package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.GroupPriceComparisonDTO;
import com.freshfarm.orbit.dto.response.PriceInsightDTO;

import java.math.BigDecimal;

public interface PriceInsightService {
    /**
     * Compares a farmer's listed price with (a) other farmers on the platform and
     * (b) the typical open-market price estimated by the configured OpenAI model.
     *
     * @param excludeProductId listing to leave out of platform statistics (may be null)
     */
    /** One market estimate for the product plus every farmer's price measured against it. */
    GroupPriceComparisonDTO compareGroup(String groupKey, String location);

    PriceInsightDTO analyze(String productName, BigDecimal price, String unit, String location, Long excludeProductId);
}
