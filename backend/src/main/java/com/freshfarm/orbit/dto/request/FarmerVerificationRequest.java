package com.freshfarm.orbit.dto.request;

import lombok.Data;

@Data
public class FarmerVerificationRequest {
    private String action; // APPROVE, REJECT, SUSPEND
    private String remarks;
}
