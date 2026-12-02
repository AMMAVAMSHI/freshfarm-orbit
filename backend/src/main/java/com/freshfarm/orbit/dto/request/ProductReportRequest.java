package com.freshfarm.orbit.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ProductReportRequest {
    @NotNull private Long productId;
    @NotNull private String reason; // ReportReason enum name
    private String details;
}
