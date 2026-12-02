package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PriceInsightDTO {
    private String productName;
    private BigDecimal listedPrice;
    private String unit;

    // What other farmers on FreshFarm Orbit charge (real data)
    private int platformListings;
    private BigDecimal platformMin;
    private BigDecimal platformMax;
    private BigDecimal platformAvg;

    // Typical open-market range (AI estimate; null when AI is not configured)
    private BigDecimal marketMin;
    private BigDecimal marketMax;
    private String marketBasis;      // e.g. "Typical retail price in Telangana"

    private String verdict;          // BELOW_MARKET, FAIR, ABOVE_MARKET, UNKNOWN
    private Double differencePercent; // vs market midpoint (or platform average when no AI estimate)
    private String summary;
    private String source;           // AI_ESTIMATE or PLATFORM_DATA
    private String disclaimer;
}
