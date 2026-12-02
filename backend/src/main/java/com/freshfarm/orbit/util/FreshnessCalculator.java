package com.freshfarm.orbit.util;

import com.freshfarm.orbit.entity.enums.FreshnessStatus;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * Calculates a product's freshness status from its harvest and expiry dates.
 *
 * This is a transparency/traceability aid only. It does NOT and cannot
 * guarantee food safety or the absence of adulteration - it simply reflects
 * the dates the farmer has declared for the product.
 */
public final class FreshnessCalculator {

    private static final long EXPIRING_SOON_THRESHOLD_DAYS = 3;
    private static final long WARNING_THRESHOLD_DAYS = 7;

    private FreshnessCalculator() {
    }

    public static FreshnessStatus calculate(LocalDate harvestDate, LocalDate expiryDate) {
        if (expiryDate == null) {
            return FreshnessStatus.FRESH;
        }

        LocalDate today = LocalDate.now();

        if (today.isAfter(expiryDate)) {
            return FreshnessStatus.EXPIRED;
        }

        long daysUntilExpiry = ChronoUnit.DAYS.between(today, expiryDate);

        if (daysUntilExpiry <= EXPIRING_SOON_THRESHOLD_DAYS) {
            return FreshnessStatus.EXPIRING_SOON;
        }

        if (daysUntilExpiry <= WARNING_THRESHOLD_DAYS) {
            return FreshnessStatus.FRESHNESS_WARNING;
        }

        return FreshnessStatus.FRESH;
    }
}
