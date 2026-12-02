package com.freshfarm.orbit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ProductRequest {
    @NotBlank private String name;
    private String description;
    @NotNull private Long categoryId;
    @NotNull private BigDecimal price;
    @NotBlank private String unit;
    private Double minOrderQuantity;
    @NotNull private Double availableStock;
    private LocalDate cultivationDate;
    private LocalDate harvestDate;
    private LocalDate expiryDate;
    private String storageMethod;
    private String farmingMethod;
    private boolean organic;
    private String location;
    private Double latitude;
    private Double longitude;
}
