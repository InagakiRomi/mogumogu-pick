package com.romi.mogumogu.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.romi.mogumogu.dto.PageResponse;
import com.romi.mogumogu.dto.restaurant.RestaurantRandomResponse;
import com.romi.mogumogu.dto.restaurant.RestaurantResponse;
import com.romi.mogumogu.entity.RestaurantEntity;
import com.romi.mogumogu.helper.UserHelper;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RestaurantRandomService {
    private final RestaurantService restaurantService;
    private final RestaurantSelectionService restaurantSelectionService;
    private final UserHelper userHelper;

    /** 抽籤池快取Key */
    private record RandomPoolKey(
            Integer userId,
            Integer groupId,
            Integer categoryId) {
    }

    /** 抽籤池資料 */
    private record RandomPool(
            long total,
            List<Integer> remainingIds) {
    }

    /** 使用者抽籤池快取 */
    private final Cache<RandomPoolKey, RandomPool> randomPoolCache = Caffeine.newBuilder()
            .expireAfterAccess(Duration.ofMinutes(30))
            .maximumSize(1000)
            .build();

    /** 抽取自己所屬群組的一間餐廳 */
    public RestaurantRandomResponse getRandomRestaurant(Integer categoryId) {
        // 取得目前登入使用者及群組ID
        Integer userId = userHelper.getCurrentUserId();
        Integer groupId = userHelper.getUserGroupId();

        // 建立快取Key
        RandomPoolKey key = new RandomPoolKey(userId, groupId, categoryId);

        // 取得抽籤池快取
        RandomPool pool = randomPoolCache.getIfPresent(key);

        // 快取不存在或已抽完時重新抓取資料
        if (pool == null || pool.remainingIds().isEmpty()) {
            // 取得自己所屬群組的餐廳清單
            PageResponse<RestaurantResponse> restaurantList = restaurantService.getRestaurants(
                    groupId, null, categoryId, Pageable.unpaged());

            // 獲取總筆數
            long randomTotal = restaurantList.total();

            // 檢查餐廳列表是否為空
            if (randomTotal <= 0 || restaurantList.data().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "找不到餐廳資料");
            }

            // 儲存餐廳ID
            List<Integer> randomPool = new ArrayList<>();

            for (RestaurantResponse restaurant : restaurantList.data()) {
                randomPool.add(restaurant.restaurantId());
            }

            // 建立抽籤池並儲存快取
            pool = new RandomPool(randomTotal, randomPool);
            randomPoolCache.put(key, pool);
        }

        // 取得抽籤池及總筆數
        List<Integer> randomPool = pool.remainingIds();
        long randomTotal = pool.total();

        // 隨機取得一筆餐廳ID
        int randomIndex = ThreadLocalRandom.current().nextInt(randomPool.size());
        Integer restaurantId = randomPool.get(randomIndex);

        // 取得選中的餐廳
        RestaurantResponse selectedRestaurant = restaurantService.getRestaurantById(restaurantId);

        // 抽籤池移除抽到的餐廳編號
        randomPool.remove(randomIndex);

        // 計算剩餘總數
        Integer remainingCount = randomPool.size();

        return RestaurantRandomResponse.from(
                selectedRestaurant, randomTotal, remainingCount);
    }

    /** 選擇餐廳 */
    @Transactional
    public RestaurantResponse chooseRestaurant(Integer restaurantId) {
        // 取得餐廳資料
        RestaurantEntity restaurant = restaurantService.getRestaurant(restaurantId);

        // 檢查是否屬於目前使用者的群組
        userHelper.validateGroupAccess(restaurant.getGroupId());

        // 更新選取紀錄
        restaurant.setSelectedCount(restaurant.getSelectedCount() + 1);
        restaurant.setLastSelectedAt(LocalDateTime.now());

        // 建立抽選紀錄
        restaurantSelectionService.createGroupSelection(restaurantId);

        // 重置抽籤池
        clearRandomPool();

        return RestaurantResponse.from(restaurant);
    }

    /** 重置目前使用者的抽籤池 */
    public void clearRandomPool() {
        Integer userId = userHelper.getCurrentUserId();

        randomPoolCache.asMap().keySet()
                .removeIf(key -> key.userId().equals(userId));
    }
}