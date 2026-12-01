package com.romi.mogumogu.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.romi.mogumogu.dto.User.UserResponse;
import com.romi.mogumogu.entity.UserEntity;
import com.romi.mogumogu.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;

    /** 取得目前登入的使用者資料 */
    public UserResponse getMe(Integer userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "使用者不存在"));

        return UserResponse.from(user);
    }
}
