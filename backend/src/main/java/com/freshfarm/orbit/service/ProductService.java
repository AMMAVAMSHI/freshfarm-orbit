package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.request.ProductRequest;
import com.freshfarm.orbit.dto.response.ProductDTO;
import com.freshfarm.orbit.dto.response.ProductGroupDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

public interface ProductService {
    ProductDTO createProduct(Long farmerId, ProductRequest request);
    ProductDTO updateProduct(Long farmerId, Long productId, ProductRequest request);
    void deleteProduct(Long farmerId, Long productId);
    void addImages(Long farmerId, Long productId, List<MultipartFile> images);
    void addCapturedImages(Long farmerId, Long userId, Long productId, List<MultipartFile> images, String metaJson);
    String issueCaptureToken(Long userId);
    List<ProductGroupDTO> getProductGroups(String keyword, Long categoryId);
    ProductGroupDTO getProductGroup(String groupKey);
    List<ProductDTO> getGroupListings(String groupKey, Double lat, Double lng);
    ProductDTO getProduct(Long productId, boolean incrementView);
    Page<ProductDTO> searchMarketplace(String keyword, Long categoryId, Boolean organic,
                                        BigDecimal minPrice, BigDecimal maxPrice,
                                        Double lat, Double lng, String sort, Pageable pageable);
    Page<ProductDTO> getFarmerProducts(Long farmerId, Pageable pageable);

    /** What customers see on a farmer's public page: only active listings. */
    Page<ProductDTO> getPublicFarmerProducts(Long farmerId, Pageable pageable);
    Page<ProductDTO> getAllForAdmin(Long categoryId, Long farmerId, Pageable pageable);
    void setStatus(Long productId, String status);
    List<ProductDTO> recommendedForCustomer(Long customerId, int limit);
}
