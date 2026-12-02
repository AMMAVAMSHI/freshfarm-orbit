package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.CartItemDTO;

import java.util.List;

public interface CartService {
    List<CartItemDTO> getCart(Long customerId);
    CartItemDTO addOrUpdateItem(Long customerId, Long productId, Double quantity);
    void removeItem(Long customerId, Long productId);
    void clearCart(Long customerId);
}
