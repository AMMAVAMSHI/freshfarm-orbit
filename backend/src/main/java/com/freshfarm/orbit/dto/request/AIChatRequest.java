package com.freshfarm.orbit.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AIChatRequest {
    @NotBlank private String message;
}
