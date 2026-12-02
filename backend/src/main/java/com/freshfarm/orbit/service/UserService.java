package com.freshfarm.orbit.service;

import com.freshfarm.orbit.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface UserService {
    Page<User> search(String keyword, String role, Pageable pageable);
    User setActive(Long userId, boolean active);
}
