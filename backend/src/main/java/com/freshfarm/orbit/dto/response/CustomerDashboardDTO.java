package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerDashboardDTO {
    private long totalOrders;
    private long pendingOrders;
    private long deliveredOrders;
    private long cartItems;
    private long wishlistItems;
}
