package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.AdminDashboardDTO;
import com.freshfarm.orbit.dto.response.FarmerDashboardDTO;
import com.freshfarm.orbit.dto.response.CustomerDashboardDTO;
import com.freshfarm.orbit.dto.response.OrderDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface OrderService {
    OrderDTO placeOrder(Long customerId, String deliveryAddress);
    Page<OrderDTO> getCustomerOrders(Long customerId, Pageable pageable);
    Page<OrderDTO> getFarmerOrders(Long farmerId, String status, Pageable pageable);
    OrderDTO getOrder(Long orderId);
    /** Returns the order only if it belongs to this customer (404 otherwise). */
    OrderDTO getCustomerOrder(Long customerId, Long orderId);
    OrderDTO updateStatus(Long farmerId, Long orderId, String status);
    void cancelOrder(Long customerId, Long orderId);
    AdminDashboardDTO getAdminDashboard();
    FarmerDashboardDTO getFarmerDashboard(Long farmerId);
    CustomerDashboardDTO getCustomerDashboard(Long customerId);
}
