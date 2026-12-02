package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.request.CustomerRegisterRequest;
import com.freshfarm.orbit.dto.request.FarmerRegisterRequest;
import com.freshfarm.orbit.dto.request.LoginRequest;
import com.freshfarm.orbit.dto.response.AuthResponse;
import com.freshfarm.orbit.entity.CustomerProfile;
import com.freshfarm.orbit.entity.FarmerProfile;
import com.freshfarm.orbit.entity.User;
import com.freshfarm.orbit.entity.enums.FarmingType;
import com.freshfarm.orbit.entity.enums.Role;
import com.freshfarm.orbit.entity.enums.VerificationStatus;
import com.freshfarm.orbit.exception.BadRequestException;
import com.freshfarm.orbit.exception.DuplicateResourceException;
import com.freshfarm.orbit.repository.CustomerProfileRepository;
import com.freshfarm.orbit.repository.FarmerProfileRepository;
import com.freshfarm.orbit.repository.UserRepository;
import com.freshfarm.orbit.security.JwtUtil;
import com.freshfarm.orbit.security.UserPrincipal;
import com.freshfarm.orbit.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    @Override
    @Transactional
    public AuthResponse registerCustomer(CustomerRegisterRequest request) {
        validateUniqueness(request.getEmail(), request.getPhone());

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.CUSTOMER)
                .active(true)
                .build();
        user = userRepository.save(user);

        CustomerProfile profile = CustomerProfile.builder()
                .user(user)
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .build();
        customerProfileRepository.save(profile);

        return buildAuthResponse(user);
    }

    @Override
    @Transactional
    public AuthResponse registerFarmer(FarmerRegisterRequest request) {
        validateUniqueness(request.getEmail(), request.getPhone());

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.FARMER)
                .active(true)
                .build();
        user = userRepository.save(user);

        FarmingType farmingType = null;
        if (request.getFarmingType() != null && !request.getFarmingType().isBlank()) {
            try {
                farmingType = FarmingType.valueOf(request.getFarmingType().toUpperCase());
            } catch (IllegalArgumentException ignored) {
            }
        }

        FarmerProfile profile = FarmerProfile.builder()
                .user(user)
                .farmName(request.getFarmName())
                .farmAddress(request.getFarmAddress())
                .village(request.getVillage())
                .district(request.getDistrict())
                .state(request.getState())
                .pincode(request.getPincode())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .farmingType(farmingType)
                .description(request.getDescription())
                .verificationStatus(VerificationStatus.PENDING)
                .verificationInfo(request.getVerificationInfo())
                .build();
        farmerProfileRepository.save(profile);

        return buildAuthResponse(user);
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!user.isActive()) {
            throw new BadRequestException("Your account has been deactivated. Please contact support.");
        }

        return buildAuthResponse(user);
    }

    @Override
    @Transactional
    public void changePassword(Long userId, String currentPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User not found"));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    private void validateUniqueness(String email, String phone) {
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }
        if (userRepository.existsByPhone(phone)) {
            throw new DuplicateResourceException("An account with this phone number already exists");
        }
    }

    private AuthResponse buildAuthResponse(User user) {
        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtUtil.generateToken(principal, user.getId(), user.getRole().name());
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .build();
    }
}
