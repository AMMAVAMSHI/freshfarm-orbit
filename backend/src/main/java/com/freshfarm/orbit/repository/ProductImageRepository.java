package com.freshfarm.orbit.repository;

import com.freshfarm.orbit.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    List<ProductImage> findByProductId(Long productId);

    boolean existsByContentHashAndLiveCaptureTrue(String contentHash);
}
