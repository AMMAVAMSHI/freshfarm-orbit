package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationDTO {
    private Long id;
    private Long customerId;
    private String customerName;
    private Long farmerId;
    private String farmerName;
    private String farmName;
    private Long productId;
    private String productName;
    private String lastMessage;
    private LocalDateTime lastMessageAt;
    private long unreadCount;
}
