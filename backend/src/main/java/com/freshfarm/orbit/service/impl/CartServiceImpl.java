package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.response.CartItemDTO;
import com.freshfarm.orbit.entity.CartItem;
import com.freshfarm.orbit.entity.CustomerProfile;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.ProductImage;
import com.freshfarm.orbit.exception.BadRequestException;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.CartItemRepository;
import com.freshfarm.orbit.repository.CustomerProfileRepository;
import com.freshfarm.orbit.repository.ProductRepository;
import com.freshfarm.orbit.service.CartService;
import com.freshfarm.orbit.service.ImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class CartServiceImpl implements CartService {

    private final CartItemRepository cartItemRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProductRepository productRepository;
    private final ImageService imageService;

    @Override
    public List<CartItemDTO> getCart(Long customerId) {
        return cartItemRepository.findByCustomerId(customerId).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional
    public CartItemDTO addOrUpdateItem(Long customerId, Long productId, Double quantity) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (product.getStatus() != com.freshfarm.orbit.entity.enums.ProductStatus.ACTIVE
                || (product.getExpiryDate() != null && product.getExpiryDate().isBefore(java.time.LocalDate.now()))) {
            throw new BadRequestException(product.getName() + " is not available for purchase");
        }
        if (quantity > product.getAvailableStock()) {
            throw new BadRequestException("Requested quantity exceeds available stock (" + product.getAvailableStock() + " " + product.getUnit() + " available)");
        }
        if (quantity < product.getMinOrderQuantity()) {
            throw new BadRequestException("Minimum order quantity is " + product.getMinOrderQuantity() + " " + product.getUnit());
        }

        Optional<CartItem> existing = cartItemRepository.findByCustomerIdAndProductId(customerId, productId);
        CartItem item = existing.orElseGet(() -> CartItem.builder().customer(customer).product(product).quantity(0.0).build());
        item.setQuantity(quantity);
        return toDTO(cartItemRepository.save(item));
    }

    @Override
    @Transactional
    public void removeItem(Long customerId, Long productId) {
        CartItem item = cartItemRepository.findByCustomerIdAndProductId(customerId, productId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found in cart"));
        cartItemRepository.delete(item);
    }

    @Override
    @Transactional
    public void clearCart(Long customerId) {
        cartItemRepository.deleteByCustomerId(customerId);
    }

    private CartItemDTO toDTO(CartItem item) {
        Product p = item.getProduct();
        ProductImage primaryImage = p.getImages().stream().filter(ProductImage::isPrimary).findFirst()
                .orElse(p.getImages().isEmpty() ? null : p.getImages().get(0));
        return CartItemDTO.builder()
                .id(item.getId())
                .productId(p.getId())
                .productName(p.getName())
                .imageDataUrl(primaryImage != null ? imageService.toDataUrlDTO(primaryImage).getDataUrl() : null)
                .price(p.getPrice())
                .unit(p.getUnit())
                .quantity(item.getQuantity())
                .availableStock(p.getAvailableStock())
                .lineTotal(p.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .farmName(p.getFarmer().getFarmName())
                .build();
    }
}
