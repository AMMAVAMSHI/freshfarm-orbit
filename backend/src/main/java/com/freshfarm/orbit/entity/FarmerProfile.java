package com.freshfarm.orbit.entity;

import com.freshfarm.orbit.entity.enums.FarmingType;
import com.freshfarm.orbit.entity.enums.VerificationStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "farmer_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FarmerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "farm_name")
    private String farmName;

    @Column(name = "farm_address")
    private String farmAddress;

    private String village;
    private String district;
    private String state;
    private String pincode;

    private Double latitude;
    private Double longitude;

    @Enumerated(EnumType.STRING)
    @Column(name = "farming_type")
    private FarmingType farmingType;

    @Column(length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(name = "verification_status")
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    @Column(name = "verification_info", length = 2000)
    private String verificationInfo;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_image_id")
    private ProductImage profileImage;

    @Builder.Default
    @Column(name = "average_rating")
    private Double averageRating = 0.0;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;
}
