package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.ProductDTO;

import java.util.List;

public interface WishlistService {
    List<ProductDTO> getWishlist(Long customerId);
    void addToWishlist(Long customerId, Long productId);
    void removeFromWishlist(Long customerId, Long productId);
}
