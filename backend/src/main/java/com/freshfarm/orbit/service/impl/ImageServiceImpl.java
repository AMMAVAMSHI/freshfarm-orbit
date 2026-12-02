package com.freshfarm.orbit.service.impl;

import org.springframework.transaction.annotation.Transactional;
import com.freshfarm.orbit.dto.response.ProductImageDTO;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.ProductImage;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.ProductImageRepository;
import com.freshfarm.orbit.service.ImageService;
import com.freshfarm.orbit.util.ImageValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Base64;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ImageServiceImpl implements ImageService {

    private final ProductImageRepository productImageRepository;

    @Override
    public ProductImage store(MultipartFile file, Product product, boolean primary) {
        ImageValidator.validate(file);
        try {
            ProductImage image = ProductImage.builder()
                    .product(product)
                    .imageBase64(Base64.getEncoder().encodeToString(file.getBytes()))
                    .contentType(file.getContentType())
                    .fileName(file.getOriginalFilename())
                    .primary(primary)
                    .build();
            return productImageRepository.save(image);
        } catch (IOException e) {
            throw new RuntimeException("Failed to read uploaded image", e);
        }
    }

    @Override
    public ProductImage storeStandalone(MultipartFile file) {
        return store(file, null, false);
    }

    @Override
    public ProductImageDTO toDataUrlDTO(ProductImage image) {
        if (image == null) return null;
        String dataUrl = "data:" + image.getContentType() + ";base64," + image.getImageBase64();
        return ProductImageDTO.builder()
                .id(image.getId())
                .dataUrl(dataUrl)
                .primary(image.isPrimary())
                .liveCapture(image.isLiveCapture())
                .captureLatitude(image.getCaptureLatitude())
                .captureLongitude(image.getCaptureLongitude())
                .capturedAt(image.getCapturedAt())
                .locationMismatch(image.isLocationMismatch())
                .build();
    }

    @Override
    public List<ProductImageDTO> toDataUrlDTOs(List<ProductImage> images) {
        return images.stream().map(this::toDataUrlDTO).toList();
    }

    @Override
    public byte[] getRawImage(Long imageId) {
        return productImageRepository.findById(imageId)
                .map(img -> Base64.getDecoder().decode(img.getImageBase64()))
                .orElseThrow(() -> new ResourceNotFoundException("Image not found"));
    }

    @Override
    public String getContentType(Long imageId) {
        return productImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found"))
                .getContentType();
    }

    @Override
    public void deleteImage(Long imageId) {
        productImageRepository.deleteById(imageId);
    }
}
