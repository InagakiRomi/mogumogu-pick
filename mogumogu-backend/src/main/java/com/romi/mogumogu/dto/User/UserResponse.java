package com.romi.mogumogu.dto.User;

import java.time.LocalDateTime;

import com.romi.mogumogu.entity.UserEntity;
import com.romi.mogumogu.enums.UserRole;

public record UserResponse(
        Integer userId,
        Integer groupId,
        Integer displayOrderId,
        UserRole role,
        String username,
        String email,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
    public static UserResponse from(UserEntity user) {
        return new UserResponse(
                user.getUserId(),
                user.getGroupId(),
                user.getDisplayOrderId(),
                user.getRole(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt(),
                user.getUpdatedAt());
    }
}
