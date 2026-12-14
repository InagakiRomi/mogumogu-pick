
package com.romi.mogumogu.service;

import java.io.IOException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.romi.mogumogu.dto.restaurant.RestaurantMapResponse;
import com.romi.mogumogu.enums.County;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class RestaurantCrawlerService {
    private static final String UrlNoCounty = "https://media.taiwan.net.tw/zh-tw/portal/travel?Tab=Restaurant&County=%s&sort=id&dir=descending";

    /** 縣市餐廳資料快取 */
    private final Cache<County, RestaurantMapResponse> restaurantCache = Caffeine.newBuilder()
            .expireAfterWrite(Duration.ofHours(24))
            .maximumSize(100)
            .build();

    /** 依據縣市搜尋餐廳 */
    public RestaurantMapResponse getMapRestaurantsByCounty(County county) {
        return restaurantCache.get(county, this::crawlRestaurants);
    }

    /** 爬取指定縣市的餐廳資料 */
    private RestaurantMapResponse crawlRestaurants(County county) {
        // 記錄開始時間
        long startTime = System.currentTimeMillis();

        // 取得所有分頁的餐廳詳細網址
        String countyName = county.getDisplayName();
        List<String> urls = getAllRestaurantUrls(countyName);

        log.info("{}共有{}筆餐廳資料", countyName, urls.size());

        // 建立固定執行緒池，限制同時爬取4筆
        ExecutorService executor = Executors.newFixedThreadPool(8);

        List<RestaurantMapResponse.Restaurant> restaurants;

        try {
            // 平行爬取所有餐廳詳細資料
            List<CompletableFuture<RestaurantMapResponse.Restaurant>> futures = urls.stream()
                    .map(url -> CompletableFuture.supplyAsync(
                            () -> safeParseRestaurant(url), executor))
                    .toList();

            restaurants = futures.stream()

                    // 取得爬取結果
                    .map(CompletableFuture::join)

                    // 排除爬取失敗的餐廳
                    .filter(Objects::nonNull)

                    // 排除沒有完整經緯度的餐廳
                    .filter(restaurant -> restaurant.latitude() != null
                            && restaurant.longitude() != null)

                    // 轉換成 List
                    .toList();

        } finally {
            executor.shutdown();
        }

        // 記錄爬取結果與執行時間
        log.info("{}爬取完成，有效資料：{}/{}筆，耗時：{}秒",
                countyName,
                restaurants.size(),
                urls.size(),
                (System.currentTimeMillis() - startTime) / 1000.0);

        // 包裝成地圖餐廳 Response DTO
        return new RestaurantMapResponse(
                restaurants,
                restaurants.size(),
                null,
                null);
    }

    /** 取得外部網頁 */
    private Document fetchDocument(String url) {
        try {
            return Jsoup.connect(url)
                    .timeout(10000)
                    .get();

        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "外部餐廳資料回傳異常");
        }
    }

    /** 取得所有分頁的餐廳詳細網址 */
    private List<String> getAllRestaurantUrls(String countyName) {
        List<String> urls = new ArrayList<>();

        // 設定第一頁網址
        String pageUrl = UrlNoCounty.formatted(countyName);

        // 持續爬取直到沒有下一頁
        while (pageUrl != null && !pageUrl.isBlank()) {
            // 取得目前頁面的 HTML
            Document document = fetchDocument(pageUrl);

            // 將目前頁面的餐廳網址加入清單
            urls.addAll(getRestaurantUrls(document));

            // 取得下一頁網址
            pageUrl = getNextPageUrl(document);
        }

        // 排除重複網址
        return urls.stream()
                .distinct()
                .toList();
    }

    /** 取得下一頁網址 */
    private String getNextPageUrl(Document document) {
        // 取得下一頁超連結
        Element element = document.selectFirst(".pagination a[rel=next]");

        // 如果沒有下一頁則回傳 null
        return element == null
                ? null
                : element.absUrl("href");
    }

    /** 取得餐廳詳細網址清單 */
    private List<String> getRestaurantUrls(Document document) {
        return document
                // 取得餐廳詳細頁面的超連結
                .select(".textList a[href*=/travel/details/restaurant_]")

                // 轉換成 Stream
                .stream()

                // 取得完整網址
                .map(element -> element.absUrl("href"))

                // 排除重複網址
                .distinct()

                // 轉換成 List
                .toList();
    }

    /** 安全取得餐廳詳細資料 */
    private RestaurantMapResponse.Restaurant safeParseRestaurant(String url) {
        try {
            // 取得餐廳詳細頁面
            Document document = fetchDocument(url);

            // 解析餐廳詳細資料
            return parseRestaurant(document);

        } catch (ResponseStatusException e) {
            log.warn("餐廳資料爬取失敗：{}", url, e);
            return null;
        }
    }

    /** 解析餐廳詳細資料 */
    private RestaurantMapResponse.Restaurant parseRestaurant(Document document) {
        // 取得地圖資料元素
        Element element = document.selectFirst(".maplink[data-px][data-py]");

        // 沒有地圖資料則略過該餐廳
        if (element == null) {
            return null;
        }

        // 取得餐廳名稱
        String name = element.attr("data-name");

        // 取得餐廳地址
        String address = element.attr("data-address");

        // 取得餐廳經緯度
        Double latitude = parseDouble(element.attr("data-py"));
        Double longitude = parseDouble(element.attr("data-px"));

        // 建立餐廳 Response DTO
        return new RestaurantMapResponse.Restaurant(
                name,
                latitude,
                longitude,
                address);
    }

    /** 將字串轉換成 Double，保留小數點後六位 */
    private Double parseDouble(String value) {
        try {
            return Math.round(Double.parseDouble(value) * 1000000.0) / 1000000.0;
        } catch (NumberFormatException e) {
            return null;
        }
    }
}