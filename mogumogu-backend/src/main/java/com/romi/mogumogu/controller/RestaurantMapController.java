package com.romi.mogumogu.controller;

import java.math.BigDecimal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.romi.mogumogu.service.RestaurantCrawlerService;
import com.romi.mogumogu.service.RestaurantMapService;
import com.romi.mogumogu.dto.restaurant.RestaurantMapResponse;
import com.romi.mogumogu.enums.County;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/map")
@Tag(name = "restaurant-map", description = "餐廳地圖")
public class RestaurantMapController {
    private final RestaurantMapService restaurantMapService;
    private final RestaurantCrawlerService restaurantCrawlerService;

    @GetMapping("/nearby")
    @Operation(summary = "搜尋附近餐廳")
    public RestaurantMapResponse getMapRestaurants(
            @RequestParam(defaultValue = "25.0478") @DecimalMin("-90") @DecimalMax("90") BigDecimal lat,
            @RequestParam(defaultValue = "121.517") @DecimalMin("-180") @DecimalMax("180") BigDecimal lon,
            @RequestParam(defaultValue = "50") @Min(1) @Max(3000) int radius) {
        return restaurantMapService.getMapRestaurants(lat.doubleValue(), lon.doubleValue(), radius);
    }

    @GetMapping("/county")
    @Operation(summary = "依據縣市搜尋餐廳")
    public RestaurantMapResponse getMapRestaurantsByCounty(
            @RequestParam(defaultValue = "NEW_TAIPEI") County county) {
        return restaurantCrawlerService.getMapRestaurantsByCounty(county);
    }
}
