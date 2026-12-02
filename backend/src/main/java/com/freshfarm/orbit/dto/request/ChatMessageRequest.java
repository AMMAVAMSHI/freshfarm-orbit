package com.freshfarm.orbit.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ChatMessageRequest {
    private Long farmerId;
    private Long customerId;
    private Long productId;
    @NotBlank private String content;
}
