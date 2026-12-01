package com.romi.mogumogu.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.romi.mogumogu.dto.User.UserResponse;
import com.romi.mogumogu.service.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/users")
@Tag(name = "user", description = "使用者帳號")
public class UserController {
    private final UserService userService;

    @GetMapping("/me")
    @Operation(summary = "取得目前登入的使用者資料")
    public UserResponse getMe(@AuthenticationPrincipal Jwt jwt) {
        Integer userId = Integer.valueOf(jwt.getSubject());

        return userService.getMe(userId);
    }
}
