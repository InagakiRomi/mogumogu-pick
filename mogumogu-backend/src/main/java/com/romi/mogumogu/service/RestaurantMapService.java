package com.romi.mogumogu.service;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.romi.mogumogu.dto.restaurant.OverpassResponse;
import com.romi.mogumogu.dto.restaurant.RestaurantMapResponse;

import lombok.extern.slf4j.Slf4j;
import net.sf.geographiclib.Geodesic;

@Slf4j
@Service
public class RestaurantMapService {
    private final RestClient restClient;

    // 座標保留小數點後三位，讓附近的位置共用快取
    private static final double COORDINATE_SCALE = 1000.0;

    // 搜尋緩衝距離（公尺），避免座標四捨五入後遺漏邊界資料
    private static final int SEARCH_BUFFER = 100;

    /** 附近餐廳資料快取 */
    private final Cache<CacheKey, List<RestaurantMapResponse.Restaurant>> restaurantCache = Caffeine
            .newBuilder()
            .expireAfterWrite(Duration.ofHours(24))
            .maximumSize(100)
            .build();

    /** 附近餐廳快取Key */
    private record CacheKey(double lat, double lon, int radius) {
    }

    /** 初始化 RestClient */
    public RestaurantMapService(RestClient.Builder builder) {
        this.restClient = builder
                // 設定外部API基礎網址
                .baseUrl("https://overpass-api.de")

                // 設定發送請求的應用程式名稱
                .defaultHeader("User-Agent", "MoguMogu/1.0")

                // 建立 RestClient
                .build();
    }

    /** 取得附近餐廳資料 */
    public RestaurantMapResponse getMapRestaurants(double lat, double lon, int radius) {
        // 檢查搜尋參數
        if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180)
                || radius <= 0 || radius > Integer.MAX_VALUE - SEARCH_BUFFER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "無效的搜尋座標或半徑");
        }

        // 建立快取Key
        CacheKey key = new CacheKey(
                Math.round(lat * COORDINATE_SCALE) / COORDINATE_SCALE,
                Math.round(lon * COORDINATE_SCALE) / COORDINATE_SCALE,
                radius);

        // 取得快取資料，若不存在則呼叫外部API
        List<RestaurantMapResponse.Restaurant> restaurants = restaurantCache.get(key, this::loadRestaurants);

        // 依照原始座標篩選實際搜尋範圍內的餐廳
        List<RestaurantMapResponse.Restaurant> filteredRestaurants = restaurants.stream()
                .filter(restaurant -> Geodesic.WGS84.Inverse(
                        lat, lon,
                        restaurant.latitude(), restaurant.longitude()).s12 <= radius)
                .toList();

        // 使用原始經緯度包裝地圖餐廳Response DTO
        return RestaurantMapResponse.from(filteredRestaurants, lat, lon);
    }

    /** 讀取外部餐廳資料並建立快取 */
    private List<RestaurantMapResponse.Restaurant> loadRestaurants(CacheKey key) {
        // 記錄開始時間
        long startTime = System.currentTimeMillis();

        // 使用快取座標查詢，並增加搜尋緩衝範圍
        OverpassResponse response = searchNearbyRestaurants(
                key.lat(), key.lon(), key.radius() + SEARCH_BUFFER);

        // 將外部API資料轉換成餐廳清單
        List<RestaurantMapResponse.Restaurant> restaurants = response.elements().stream()
                .map(this::toRestaurant)

                // 排除沒有完整經緯度的餐廳
                .filter(restaurant -> restaurant.latitude() != null
                        && restaurant.longitude() != null)

                // 轉換成List
                .toList();

        // 記錄撈取結果與執行時間
        log.info("撈取完成，有效資料：{}筆，耗時：{}秒",
                restaurants.size(),
                (System.currentTimeMillis() - startTime) / 1000.0);

        return restaurants;
    }

    /** 搜尋附近餐廳 */
    private OverpassResponse searchNearbyRestaurants(double lat, double lon, int radius) {
        // 建立Overpass API查詢語法
        String query = """
                [out:json][timeout:25];
                nwr["amenity"~"^(restaurant|fast_food|cafe|food_court|ice_cream)$"]["name"]
                (around:%d,%s,%s);
                out center;
                """.formatted(radius, lat, lon);

        OverpassResponse response;

        try {
            // 發送 GET 請求取得附近餐廳資料
            response = restClient.get()
                    // 設定 API 路徑及查詢參數
                    .uri("/api/interpreter?data={query}", query)

                    // 指定接收 JSON 格式
                    .accept(MediaType.APPLICATION_JSON)

                    // 取得 API 回應
                    .retrieve()

                    // 將 JSON 資料轉換成 OverpassResponse
                    .body(OverpassResponse.class);
        } catch (RestClientException e) {
            // 外部 API 請求失敗
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "無法取得外部餐廳資料", e);
        }

        // 檢查外部 API 是否回傳異常資料
        if (response == null || response.elements() == null || response.remark() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "外部餐廳資料回傳異常");
        }

        // 回傳外部 API 資料
        return response;
    }

    /** 將外部API資料轉換成地圖DTO */
    private RestaurantMapResponse.Restaurant toRestaurant(OverpassResponse.Element element) {
        // 取得餐廳標籤資料
        Map<String, String> tags = element.tags();

        // 如果沒有標籤資料，使用空Map避免發生空指標例外
        if (tags == null) {
            tags = Map.of();
        }

        // 取得餐廳名稱
        String name = tags.get("name");

        // 取得餐廳原始經緯度
        Double latitude = element.lat();
        Double longitude = element.lon();

        // 如果有中心座標，改用中心座標
        if (element.center() != null) {
            latitude = element.center().lat();
            longitude = element.center().lon();
        }

        // 取得餐廳地址
        String address = getAddress(tags);

        // 建立餐廳Response DTO
        return new RestaurantMapResponse.Restaurant(name, latitude, longitude, address);
    }

    /** 組合餐廳地址 */
    private String getAddress(Map<String, String> tags) {

        // 如果有完整地址，直接回傳
        if (tags.containsKey("addr:full")) {
            return tags.get("addr:full");
        }

        // 取得各部分地址資料
        String city = tags.get("addr:city");
        String district = tags.get("addr:district");
        String street = tags.get("addr:street");
        String houseNumber = tags.get("addr:housenumber");

        // 組合完整地址
        String address = Stream.of(city, district, street, houseNumber)
                // 排除 null 資料
                .filter(Objects::nonNull)

                // 排除空白字串
                .filter(value -> !value.isBlank())

                // 將各部分地址合併成字串
                .collect(Collectors.joining(""));

        // 如果沒有地址資料，回傳 null
        return address.isBlank() ? null : address;
    }
}