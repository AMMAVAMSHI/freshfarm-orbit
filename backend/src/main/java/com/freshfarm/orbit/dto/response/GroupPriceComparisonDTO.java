package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/** Market-vs-farmer price comparison for one product (e.g. Tomato) across all farmers selling it. */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupPriceComparisonDTO {
    private String groupKey;
    private String name;
    private String unit;

    private BigDecimal marketMin;       // AI estimate, null when AI is not configured
    private BigDecimal marketMax;
    private String marketBasis;
    private String source;              // AI_ESTIMATE or PLATFORM_DATA
    private String disclaimer;

    private BigDecimal platformMin;
    private BigDecimal platformMax;
    private BigDecimal platformAvg;

    private List<Listing> listings;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Listing {
        private Long productId;
        private String farmName;
        private String farmerName;
        private String location;
        private BigDecimal price;
        private Double differencePercent;   // vs market midpoint (or platform average without AI)
        private String verdict;             // BELOW_MARKET, FAIR, ABOVE_MARKET
        private boolean organic;
    }
}
