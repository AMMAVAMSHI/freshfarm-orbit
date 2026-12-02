package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDTO {
    private Long id;
    private String customerName;
    private String farmerName;
    private String farmName;
    private BigDecimal totalAmount;
    private String deliveryAddress;
    private String status;
    private LocalDateTime createdAt;
    private List<OrderItemDTO> items;
}
