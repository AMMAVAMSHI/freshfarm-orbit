package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.response.*;
import com.freshfarm.orbit.entity.*;
import com.freshfarm.orbit.entity.enums.NotificationType;
import com.freshfarm.orbit.entity.enums.OrderStatus;
import com.freshfarm.orbit.entity.enums.ProductStatus;
import com.freshfarm.orbit.entity.enums.ReportStatus;
import com.freshfarm.orbit.entity.enums.Role;
import com.freshfarm.orbit.entity.enums.VerificationStatus;
import com.freshfarm.orbit.exception.BadRequestException;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.*;
import com.freshfarm.orbit.service.NotificationService;
import com.freshfarm.orbit.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderServiceImpl implements OrderService {

    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ProductReportRepository productReportRepository;
    private final WishlistItemRepository wishlistItemRepository;

    @Override
    @Transactional
    public OrderDTO placeOrder(Long customerId, String deliveryAddress) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        List<CartItem> cartItems = cartItemRepository.findByCustomerId(customerId);
        if (cartItems.isEmpty()) {
            throw new BadRequestException("Your cart is empty");
        }

        // Group cart items by farmer - one order per farmer, per FK design (order -> single farmer)
        Map<Long, List<CartItem>> byFarmer = new HashMap<>();
        for (CartItem ci : cartItems) {
            Long farmerId = ci.getProduct().getFarmer().getId();
            byFarmer.computeIfAbsent(farmerId, k -> new java.util.ArrayList<>()).add(ci);
        }

        OrderDTO lastCreated = null;

        for (Map.Entry<Long, List<CartItem>> entry : byFarmer.entrySet()) {
            FarmerProfile farmer = farmerProfileRepository.findById(entry.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));

            Orders order = Orders.builder()
                    .customer(customer)
                    .farmer(farmer)
                    .deliveryAddress(deliveryAddress)
                    .status(OrderStatus.PENDING)
                    .totalAmount(BigDecimal.ZERO)
                    .build();
            order = orderRepository.save(order);

            BigDecimal orderTotal = BigDecimal.ZERO;

            for (CartItem ci : entry.getValue()) {
                // Lock the product row so concurrent checkouts cannot oversell the same stock
                Product product = productRepository.findByIdForUpdate(ci.getProduct().getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

                if (product.getStatus() != ProductStatus.ACTIVE
                        || (product.getExpiryDate() != null && product.getExpiryDate().isBefore(java.time.LocalDate.now()))) {
                    throw new BadRequestException(product.getName() + " is no longer available. Please remove it from your cart.");
                }
                if (ci.getQuantity() > product.getAvailableStock()) {
                    throw new BadRequestException("Insufficient stock for " + product.getName());
                }

                BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
                orderTotal = orderTotal.add(lineTotal);

                OrderItem orderItem = OrderItem.builder()
                        .order(order)
                        .product(product)
                        .productNameSnapshot(product.getName())
                        .quantity(ci.getQuantity())
                        .unitPrice(product.getPrice())
                        .lineTotal(lineTotal)
                        .build();
                orderItemRepository.save(orderItem);

                // Data consistency: decrement stock
                product.setAvailableStock(product.getAvailableStock() - ci.getQuantity());
                product.setOrderCount(product.getOrderCount() + 1);
                if (product.getAvailableStock() <= 0) {
                    product.setStatus(ProductStatus.OUT_OF_STOCK);
                }
                productRepository.save(product);

                if (product.getAvailableStock() <= 5) {
                    notificationService.notify(farmer.getUser().getId(), NotificationType.LOW_STOCK,
                            product.getName() + " is running low on stock (" + product.getAvailableStock() + " " + product.getUnit() + " left)",
                            product.getId());
                }
            }

            order.setTotalAmount(orderTotal);
            order = orderRepository.save(order);

            notificationService.notify(farmer.getUser().getId(), NotificationType.NEW_ORDER,
                    "You have a new order #" + order.getId() + " from " + customer.getUser().getName(), order.getId());
            notificationService.notify(customer.getUser().getId(), NotificationType.ORDER_PLACED,
                    "Your order #" + order.getId() + " has been placed", order.getId());

            lastCreated = toDTO(order);
        }

        cartItemRepository.deleteByCustomerId(customerId);

        return lastCreated;
    }

    @Override
    public Page<OrderDTO> getCustomerOrders(Long customerId, Pageable pageable) {
        return orderRepository.findByCustomerId(customerId, pageable).map(this::toDTO);
    }

    @Override
    public Page<OrderDTO> getFarmerOrders(Long farmerId, String status, Pageable pageable) {
        if (status != null && !status.isBlank()) {
            return orderRepository.findByFarmerIdAndStatus(farmerId, OrderStatus.valueOf(status.toUpperCase()), pageable).map(this::toDTO);
        }
        return orderRepository.findByFarmerId(farmerId, pageable).map(this::toDTO);
    }

    @Override
    public OrderDTO getOrder(Long orderId) {
        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        return toDTO(order);
    }

    @Override
    public OrderDTO getCustomerOrder(Long customerId, Long orderId) {
        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getCustomer().getId().equals(customerId)) {
            // Same answer as "does not exist" so order IDs cannot be probed
            throw new ResourceNotFoundException("Order not found");
        }
        return toDTO(order);
    }

    @Override
    @Transactional
    public OrderDTO updateStatus(Long farmerId, Long orderId, String status) {
        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getFarmer().getId().equals(farmerId)) {
            throw new BadRequestException("You do not have access to this order");
        }

        OrderStatus newStatus;
        try {
            newStatus = OrderStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid order status: " + status);
        }

        if (!isAllowedTransition(order.getStatus(), newStatus)) {
            throw new BadRequestException("An order that is " + order.getStatus() + " cannot be changed to " + newStatus);
        }

        if (newStatus == OrderStatus.CANCELLED) {
            restoreStock(order);
        }
        order.setStatus(newStatus);
        orderRepository.save(order);

        NotificationType type = switch (newStatus) {
            case CONFIRMED -> NotificationType.ORDER_CONFIRMED;
            case SHIPPED -> NotificationType.ORDER_SHIPPED;
            case DELIVERED -> NotificationType.ORDER_DELIVERED;
            case CANCELLED -> NotificationType.ORDER_CANCELLED;
            default -> NotificationType.GENERAL;
        };
        notificationService.notify(order.getCustomer().getUser().getId(), type,
                "Your order #" + order.getId() + " is now " + newStatus, order.getId());

        return toDTO(order);
    }

    @Override
    @Transactional
    public void cancelOrder(Long customerId, Long orderId) {
        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("You do not have access to this order");
        }
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("This order is already cancelled");
        }
        if (order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.SHIPPED) {
            throw new BadRequestException("This order can no longer be cancelled");
        }

        restoreStock(order);
        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);

        notificationService.notify(order.getFarmer().getUser().getId(), NotificationType.ORDER_CANCELLED,
                "Order #" + order.getId() + " was cancelled by the customer", order.getId());
    }

    /** Forward one step at a time, or cancel while the order has not shipped. Delivered/cancelled are final. */
    private boolean isAllowedTransition(OrderStatus from, OrderStatus to) {
        if (from == to) return false;
        return switch (from) {
            case PENDING -> to == OrderStatus.CONFIRMED || to == OrderStatus.CANCELLED;
            case CONFIRMED -> to == OrderStatus.PROCESSING || to == OrderStatus.SHIPPED || to == OrderStatus.CANCELLED;
            case PROCESSING -> to == OrderStatus.SHIPPED || to == OrderStatus.CANCELLED;
            case SHIPPED -> to == OrderStatus.DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }

    /** Puts the ordered quantities back on sale (called once, when an order moves to CANCELLED). */
    private void restoreStock(Orders order) {
        for (OrderItem item : order.getItems()) {
            Product product = productRepository.findByIdForUpdate(item.getProduct().getId()).orElse(null);
            if (product == null) continue;
            product.setAvailableStock(product.getAvailableStock() + item.getQuantity());
            if (product.getStatus() == ProductStatus.OUT_OF_STOCK) {
                product.setStatus(ProductStatus.ACTIVE);
            }
            productRepository.save(product);
        }
    }

    @Override
    public AdminDashboardDTO getAdminDashboard() {
        BigDecimal totalRevenue = orderRepository.findAll().stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .map(Orders::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return AdminDashboardDTO.builder()
                .totalUsers(userRepository.count())
                .totalFarmers(userRepository.countByRole(Role.FARMER))
                .verifiedFarmers(farmerProfileRepository.countByVerificationStatus(VerificationStatus.VERIFIED))
                .pendingVerifications(farmerProfileRepository.countByVerificationStatus(VerificationStatus.PENDING))
                .totalCustomers(userRepository.countByRole(Role.CUSTOMER))
                .totalProducts(productRepository.count())
                .activeProducts(productRepository.countByStatus(ProductStatus.ACTIVE))
                .totalOrders(orderRepository.count())
                .pendingOrders(orderRepository.countByStatus(OrderStatus.PENDING))
                .completedOrders(orderRepository.countByStatus(OrderStatus.DELIVERED))
                .totalRevenue(totalRevenue)
                .reportedProducts(productReportRepository.countByStatus(ReportStatus.OPEN))
                .build();
    }

    @Override
    public FarmerDashboardDTO getFarmerDashboard(Long farmerId) {
        FarmerProfile farmer = farmerProfileRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));

        BigDecimal totalSales = orderRepository.findByFarmerId(farmerId, Pageable.unpaged()).getContent().stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .map(Orders::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long lowStock = productRepository.findByFarmerId(farmerId, Pageable.unpaged()).getContent().stream()
                .filter(p -> p.getAvailableStock() != null && p.getAvailableStock() <= 5)
                .count();

        return FarmerDashboardDTO.builder()
                .totalProducts(productRepository.countByFarmerId(farmerId))
                .activeProducts(productRepository.findByFarmerId(farmerId, Pageable.unpaged()).getContent().stream()
                        .filter(p -> p.getStatus() == ProductStatus.ACTIVE).count())
                .totalOrders(orderRepository.countByFarmerId(farmerId))
                .pendingOrders(orderRepository.countByFarmerIdAndStatus(farmerId, OrderStatus.PENDING))
                .completedOrders(orderRepository.countByFarmerIdAndStatus(farmerId, OrderStatus.DELIVERED))
                .totalSales(totalSales)
                .lowStockProducts(lowStock)
                .verificationStatus(farmer.getVerificationStatus().name())
                .build();
    }

    @Override
    public CustomerDashboardDTO getCustomerDashboard(Long customerId) {
        return CustomerDashboardDTO.builder()
                .totalOrders(orderRepository.countByCustomerId(customerId))
                .pendingOrders(orderRepository.findByCustomerId(customerId, Pageable.unpaged()).getContent().stream()
                        .filter(o -> o.getStatus() == OrderStatus.PENDING).count())
                .deliveredOrders(orderRepository.findByCustomerId(customerId, Pageable.unpaged()).getContent().stream()
                        .filter(o -> o.getStatus() == OrderStatus.DELIVERED).count())
                .cartItems(cartItemRepository.findByCustomerId(customerId).size())
                .wishlistItems(wishlistItemRepository.findByCustomerId(customerId).size())
                .build();
    }

    private OrderDTO toDTO(Orders order) {
        List<OrderItemDTO> items = order.getItems().stream()
                .map(i -> OrderItemDTO.builder()
                        .productId(i.getProduct().getId())
                        .productName(i.getProductNameSnapshot())
                        .quantity(i.getQuantity())
                        .unitPrice(i.getUnitPrice())
                        .lineTotal(i.getLineTotal())
                        .build())
                .toList();

        return OrderDTO.builder()
                .id(order.getId())
                .customerName(order.getCustomer().getUser().getName())
                .farmerName(order.getFarmer().getUser().getName())
                .farmName(order.getFarmer().getFarmName())
                .totalAmount(order.getTotalAmount())
                .deliveryAddress(order.getDeliveryAddress())
                .status(order.getStatus().name())
                .createdAt(order.getCreatedAt())
                .items(items)
                .build();
    }
}
