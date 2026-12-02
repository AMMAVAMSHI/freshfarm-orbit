package com.freshfarm.orbit.service;

import com.freshfarm.orbit.entity.CustomerProfile;
import org.springframework.web.multipart.MultipartFile;

public interface CustomerService {
    CustomerProfile getByUserId(Long userId);
    CustomerProfile updateProfile(Long customerId, CustomerProfile updates);
    void uploadProfileImage(Long customerId, MultipartFile image);
}
