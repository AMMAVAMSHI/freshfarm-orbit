package com.freshfarm.orbit.repository;

import com.freshfarm.orbit.entity.Orders;
import com.freshfarm.orbit.entity.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Orders, Long> {
    Page<Orders> findByCustomerId(Long customerId, Pageable pageable);
    Page<Orders> findByFarmerId(Long farmerId, Pageable pageable);
    Page<Orders> findByFarmerIdAndStatus(Long farmerId, OrderStatus status, Pageable pageable);
    long countByStatus(OrderStatus status);
    long countByFarmerId(Long farmerId);
    long countByFarmerIdAndStatus(Long farmerId, OrderStatus status);
    long countByCustomerId(Long customerId);
}
