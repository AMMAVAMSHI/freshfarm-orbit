package com.freshfarm.orbit.service;

import com.freshfarm.orbit.entity.enums.FreshnessStatus;

import java.time.LocalDate;

public interface FreshnessService {
    FreshnessStatus getStatus(LocalDate harvestDate, LocalDate expiryDate);
}
