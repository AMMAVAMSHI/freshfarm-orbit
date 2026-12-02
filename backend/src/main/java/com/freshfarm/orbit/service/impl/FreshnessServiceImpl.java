package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.entity.enums.FreshnessStatus;
import com.freshfarm.orbit.service.FreshnessService;
import com.freshfarm.orbit.util.FreshnessCalculator;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class FreshnessServiceImpl implements FreshnessService {
    @Override
    public FreshnessStatus getStatus(LocalDate harvestDate, LocalDate expiryDate) {
        return FreshnessCalculator.calculate(harvestDate, expiryDate);
    }
}
