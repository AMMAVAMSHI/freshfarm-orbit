package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.request.CustomerRegisterRequest;
import com.freshfarm.orbit.dto.request.FarmerRegisterRequest;
import com.freshfarm.orbit.dto.request.LoginRequest;
import com.freshfarm.orbit.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse registerCustomer(CustomerRegisterRequest request);
    AuthResponse registerFarmer(FarmerRegisterRequest request);
    AuthResponse login(LoginRequest request);
    void changePassword(Long userId, String currentPassword, String newPassword);
}
