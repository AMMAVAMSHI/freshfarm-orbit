package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.request.ReviewRequest;
import com.freshfarm.orbit.dto.response.ReviewDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ReviewService {
    ReviewDTO addReview(Long customerId, ReviewRequest request);
    Page<ReviewDTO> getProductReviews(Long productId, Pageable pageable);
}
