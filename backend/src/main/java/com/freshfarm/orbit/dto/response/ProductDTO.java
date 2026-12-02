package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDTO {
    private Long id;
    private String name;
    private String description;
    private String category;
    private Long categoryId;
    private BigDecimal price;
    private String unit;
    private Double minOrderQuantity;
    private Double availableStock;
    private LocalDate cultivationDate;
    private LocalDate harvestDate;
    private LocalDate expiryDate;
    private String storageMethod;
    private String farmingMethod;
    private boolean organic;
    private String location;
    private Double latitude;
    private Double longitude;
    private String status;
    private String freshnessStatus;
    private Double averageRating;
    private Long viewCount;
    private Long orderCount;
    private List<ProductImageDTO> images;
    private boolean liveVerified;      // at least one photo was captured live in-app with GPS + timestamp
    private boolean locationMismatch;  // capture point far from the registered farm (admin review hint)

    private Long farmerId;
    private String farmerName;
    private String farmName;
    private String farmerVerificationStatus;
    private Double farmerRating;

    private Double distanceKm; // populated only for location-based queries
}
