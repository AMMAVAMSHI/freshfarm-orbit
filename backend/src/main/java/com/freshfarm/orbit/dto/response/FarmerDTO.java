package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FarmerDTO {
    private Long id;
    private Long userId;
    private String name;
    private String farmName;
    private String farmAddress;
    private String village;
    private String district;
    private String state;
    private String verificationStatus;
    private String farmingType;
    private String description;
    private Double latitude;
    private Double longitude;
    private Double averageRating;
    private Long totalProducts;
    private Double distanceKm;
    private String profileImageDataUrl;
    private String email;
    private String phone;
    private String registeredAt;
}
