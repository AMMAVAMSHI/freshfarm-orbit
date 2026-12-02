package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.response.ProductDTO;
import com.freshfarm.orbit.entity.CustomerProfile;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.WishlistItem;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.CustomerProfileRepository;
import com.freshfarm.orbit.repository.ProductRepository;
import com.freshfarm.orbit.repository.WishlistItemRepository;
import com.freshfarm.orbit.service.ProductService;
import com.freshfarm.orbit.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class WishlistServiceImpl implements WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;

    @Override
    public List<ProductDTO> getWishlist(Long customerId) {
        return wishlistItemRepository.findByCustomerId(customerId).stream()
                .map(w -> productService.getProduct(w.getProduct().getId(), false))
                .toList();
    }

    @Override
    @Transactional
    public void addToWishlist(Long customerId, Long productId) {
        if (wishlistItemRepository.findByCustomerIdAndProductId(customerId, productId).isPresent()) {
            return;
        }
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        wishlistItemRepository.save(WishlistItem.builder().customer(customer).product(product).build());
    }

    @Override
    @Transactional
    public void removeFromWishlist(Long customerId, Long productId) {
        wishlistItemRepository.deleteByCustomerIdAndProductId(customerId, productId);
    }
}
