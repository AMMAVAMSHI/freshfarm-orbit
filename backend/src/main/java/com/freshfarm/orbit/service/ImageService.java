package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.ProductImageDTO;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.ProductImage;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ImageService {
    ProductImage store(MultipartFile file, Product product, boolean primary);
    ProductImage storeStandalone(MultipartFile file);
    ProductImageDTO toDataUrlDTO(ProductImage image);
    List<ProductImageDTO> toDataUrlDTOs(List<ProductImage> images);
    byte[] getRawImage(Long imageId);
    String getContentType(Long imageId);
    void deleteImage(Long imageId);
}
