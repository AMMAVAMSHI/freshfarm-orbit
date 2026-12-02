package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.entity.User;
import com.freshfarm.orbit.entity.enums.Role;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.UserRepository;
import com.freshfarm.orbit.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    public Page<User> search(String keyword, String role, Pageable pageable) {
        if (role != null && !role.isBlank()) {
            return userRepository.findByRole(Role.valueOf(role.toUpperCase()), pageable);
        }
        if (keyword != null && !keyword.isBlank()) {
            return userRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(keyword, keyword, pageable);
        }
        return userRepository.findAll(pageable);
    }

    @Override
    @Transactional
    public User setActive(Long userId, boolean active) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setActive(active);
        return userRepository.save(user);
    }
}
