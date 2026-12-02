package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/** One marketplace "category card" - e.g. every farmer's tomatoes collapsed into a single entry. */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductGroupDTO {
    private String groupKey;       // normalised name, e.g. "tomato"
    private String name;           // display name, e.g. "Tomatoes"
    private String category;
    private Long categoryId;
    private String unit;
    private int farmerCount;
    private int listingCount;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private BigDecimal avgPrice;
    private boolean organicAvailable;
    private boolean liveVerifiedAvailable;
    private String imageDataUrl;   // one representative image
    private Double distanceKm;     // nearest listing when lat/lng supplied
}
