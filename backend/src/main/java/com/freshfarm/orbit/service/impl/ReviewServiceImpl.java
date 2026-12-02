package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.request.ReviewRequest;
import com.freshfarm.orbit.dto.response.ReviewDTO;
import com.freshfarm.orbit.entity.*;
import com.freshfarm.orbit.exception.BadRequestException;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.*;
import com.freshfarm.orbit.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    @Override
    @Transactional
    public ReviewDTO addReview(Long customerId, ReviewRequest request) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        Orders order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("You can only review your own orders");
        }
        if (order.getStatus() != com.freshfarm.orbit.entity.enums.OrderStatus.DELIVERED) {
            throw new BadRequestException("You can review a product after the order is delivered");
        }
        if (!orderItemRepository.existsByOrderIdAndProductId(order.getId(), product.getId())) {
            throw new BadRequestException("This product was not part of the specified order");
        }
        if (reviewRepository.existsByOrderIdAndProductId(order.getId(), product.getId())) {
            throw new BadRequestException("You have already reviewed this product for this order");
        }

        Review review = Review.builder()
                .customer(customer)
                .product(product)
                .order(order)
                .rating(request.getRating())
                .reviewText(request.getReviewText())
                .build();
        review = reviewRepository.save(review);

        recalculateProductRating(product);

        return toDTO(review);
    }

    @Override
    public Page<ReviewDTO> getProductReviews(Long productId, Pageable pageable) {
        return reviewRepository.findByProductId(productId, pageable).map(this::toDTO);
    }

    private void recalculateProductRating(Product product) {
        var reviews = reviewRepository.findByProductId(product.getId(), Pageable.unpaged()).getContent();
        double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
        product.setAverageRating(Math.round(avg * 10.0) / 10.0);
        productRepository.save(product);
    }

    private ReviewDTO toDTO(Review r) {
        return ReviewDTO.builder()
                .id(r.getId())
                .customerName(r.getCustomer().getUser().getName())
                .rating(r.getRating())
                .reviewText(r.getReviewText())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
