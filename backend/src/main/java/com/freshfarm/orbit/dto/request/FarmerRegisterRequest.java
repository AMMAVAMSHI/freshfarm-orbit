package com.freshfarm.orbit.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class FarmerRegisterRequest {
    @NotBlank private String name;
    @Email @NotBlank private String email;
    @NotBlank private String phone;
    @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") private String password;
    @NotBlank private String farmName;
    private String farmAddress;
    private String village;
    private String district;
    private String state;
    private String pincode;
    private Double latitude;
    private Double longitude;
    private String farmingType; // ORGANIC, NATURAL, CONVENTIONAL, MIXED
    private String description;
    private String verificationInfo;
}
