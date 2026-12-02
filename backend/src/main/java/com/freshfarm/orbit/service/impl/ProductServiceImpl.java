package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.request.ProductRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.freshfarm.orbit.dto.response.ProductDTO;
import com.freshfarm.orbit.dto.response.ProductGroupDTO;
import com.freshfarm.orbit.dto.response.ProductImageDTO;
import com.freshfarm.orbit.service.CaptureVerifier;
import com.freshfarm.orbit.entity.FarmerProfile;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.ProductCategory;
import com.freshfarm.orbit.entity.ProductImage;
import com.freshfarm.orbit.entity.enums.ProductStatus;
import com.freshfarm.orbit.entity.enums.VerificationStatus;
import com.freshfarm.orbit.exception.BadRequestException;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.FarmerProfileRepository;
import com.freshfarm.orbit.repository.ProductCategoryRepository;
import com.freshfarm.orbit.repository.ProductRepository;
import com.freshfarm.orbit.service.FreshnessService;
import com.freshfarm.orbit.service.ImageService;
import com.freshfarm.orbit.service.ProductService;
import com.freshfarm.orbit.util.DistanceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductCategoryRepository categoryRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final ImageService imageService;
    private final FreshnessService freshnessService;
    private final CaptureVerifier captureVerifier;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public ProductDTO createProduct(Long farmerId, ProductRequest request) {
        FarmerProfile farmer = farmerProfileRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));

        if (farmer.getVerificationStatus() != VerificationStatus.VERIFIED) {
            throw new BadRequestException("Only verified farmers can list products");
        }

        ProductCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Product product = Product.builder()
                .farmer(farmer)
                .category(category)
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .unit(request.getUnit())
                .minOrderQuantity(request.getMinOrderQuantity() != null ? request.getMinOrderQuantity() : 1.0)
                .availableStock(request.getAvailableStock())
                .cultivationDate(request.getCultivationDate())
                .harvestDate(request.getHarvestDate())
                .expiryDate(request.getExpiryDate())
                .storageMethod(request.getStorageMethod())
                .farmingMethod(request.getFarmingMethod())
                .organic(request.isOrganic())
                .location(request.getLocation())
                .latitude(request.getLatitude() != null ? request.getLatitude() : farmer.getLatitude())
                .longitude(request.getLongitude() != null ? request.getLongitude() : farmer.getLongitude())
                .status(ProductStatus.ACTIVE)
                .build();

        product = productRepository.save(product);
        return toDTO(product, null, false);
    }

    @Override
    @Transactional
    public ProductDTO updateProduct(Long farmerId, Long productId, ProductRequest request) {
        Product product = getOwnedProduct(farmerId, productId);
        ProductCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setCategory(category);
        product.setPrice(request.getPrice());
        product.setUnit(request.getUnit());
        product.setMinOrderQuantity(request.getMinOrderQuantity() != null ? request.getMinOrderQuantity() : 1.0);
        product.setAvailableStock(request.getAvailableStock());
        product.setCultivationDate(request.getCultivationDate());
        product.setHarvestDate(request.getHarvestDate());
        product.setExpiryDate(request.getExpiryDate());
        product.setStorageMethod(request.getStorageMethod());
        product.setFarmingMethod(request.getFarmingMethod());
        product.setOrganic(request.isOrganic());
        product.setLocation(request.getLocation());
        if (request.getLatitude() != null) product.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) product.setLongitude(request.getLongitude());

        // A farmer who corrects the expiry date of an expired listing puts it back on sale
        if (product.getStatus() == ProductStatus.EXPIRED
                && (product.getExpiryDate() == null || !product.getExpiryDate().isBefore(java.time.LocalDate.now()))) {
            product.setStatus(ProductStatus.ACTIVE);
        }

        return toDTO(productRepository.save(product), null, false);
    }

    @Override
    @Transactional
    public void deleteProduct(Long farmerId, Long productId) {
        Product product = getOwnedProduct(farmerId, productId);
        product.setStatus(ProductStatus.REMOVED);
        productRepository.save(product);
    }

    @Override
    @Transactional
    public void addImages(Long farmerId, Long productId, List<MultipartFile> images) {
        Product product = getOwnedProduct(farmerId, productId);
        boolean hasPrimary = product.getImages().stream().anyMatch(ProductImage::isPrimary);
        for (MultipartFile file : images) {
            ProductImage stored = imageService.store(file, product, !hasPrimary);
            hasPrimary = true;
            product.getImages().add(stored);
        }
        productRepository.save(product);
    }

    @Override
    @Transactional
    public ProductDTO getProduct(Long productId, boolean incrementView) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (incrementView && product.getStatus() == ProductStatus.REMOVED) {
            throw new ResourceNotFoundException("Product not found");
        }
        if (incrementView) {
            product.setViewCount(product.getViewCount() + 1);
            productRepository.save(product);
        }
        return toDTO(product, null, true);
    }

    @Override
    public Page<ProductDTO> searchMarketplace(String keyword, Long categoryId, Boolean organic,
                                               BigDecimal minPrice, BigDecimal maxPrice,
                                               Double lat, Double lng, String sort, Pageable pageable) {

        Page<Product> page = productRepository.search(
                (keyword == null || keyword.isBlank()) ? null : keyword,
                categoryId, organic, minPrice, maxPrice, pageable);

        List<ProductDTO> dtos = page.getContent().stream()
                .map(p -> {
                    Double distance = (lat != null && lng != null)
                            ? DistanceCalculator.distanceKm(lat, lng, p.getLatitude(), p.getLongitude())
                            : null;
                    return toDTO(p, distance, false);
                })
                .collect(java.util.stream.Collectors.toList());

        if ("price_low".equalsIgnoreCase(sort)) {
            dtos.sort(Comparator.comparing(ProductDTO::getPrice));
        } else if ("price_high".equalsIgnoreCase(sort)) {
            dtos.sort(Comparator.comparing(ProductDTO::getPrice).reversed());
        } else if ("nearest".equalsIgnoreCase(sort)) {
            dtos.sort(Comparator.comparing(d -> d.getDistanceKm() == null ? Double.MAX_VALUE : d.getDistanceKm()));
        } else if ("rating".equalsIgnoreCase(sort)) {
            dtos.sort(Comparator.comparing(ProductDTO::getAverageRating, Comparator.nullsLast(Comparator.reverseOrder())));
        } else if ("popular".equalsIgnoreCase(sort)) {
            dtos.sort(Comparator.comparing(ProductDTO::getOrderCount, Comparator.nullsLast(Comparator.reverseOrder())));
        }
        // default "newest" -> already ordered by query/id desc via Pageable sort from controller

        return new PageImpl<>(dtos, pageable, page.getTotalElements());
    }

    @Override
    public Page<ProductDTO> getFarmerProducts(Long farmerId, Pageable pageable) {
        // Soft-deleted (REMOVED) listings never show up again
        return productRepository.findByFarmerIdAndStatusNot(farmerId, ProductStatus.REMOVED, pageable)
                .map(p -> toDTO(p, null, false));
    }

    @Override
    public Page<ProductDTO> getPublicFarmerProducts(Long farmerId, Pageable pageable) {
        return productRepository.findByFarmerIdAndStatus(farmerId, ProductStatus.ACTIVE, pageable)
                .map(p -> toDTO(p, null, false));
    }

    @Override
    public Page<ProductDTO> getAllForAdmin(Long categoryId, Long farmerId, Pageable pageable) {
        Page<Product> page;
        if (farmerId != null) {
            page = productRepository.findByFarmerId(farmerId, pageable);
        } else {
            page = productRepository.findAll(pageable);
        }
        return page.map(p -> toDTO(p, null, false));
    }

    @Override
    @Transactional
    public void setStatus(Long productId, String status) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        try {
            product.setStatus(ProductStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid product status: " + status);
        }
        productRepository.save(product);
    }

    @Override
    public List<ProductDTO> recommendedForCustomer(Long customerId, int limit) {
        // Simple heuristic recommendation: highest rated & most ordered active products.
        // (customerId reserved for future personalization based on order/wishlist history)
        return productRepository.findByStatusOrderByOrderCountDesc(ProductStatus.ACTIVE,
                        org.springframework.data.domain.PageRequest.of(0, limit))
                .stream()
                .map(p -> toDTO(p, null, false))
                .toList();
    }

    // ------------------------------------------------------------------
    // Live camera capture (anti-fake images)
    // ------------------------------------------------------------------

    @Override
    public String issueCaptureToken(Long userId) {
        return captureVerifier.issueToken(userId);
    }

    @Override
    @Transactional
    public void addCapturedImages(Long farmerId, Long userId, Long productId,
                                  List<MultipartFile> images, String metaJson) {
        Product product = getOwnedProduct(farmerId, productId);
        if (images == null || images.isEmpty()) {
            throw new BadRequestException("Capture at least one photo with the camera");
        }
        if (product.getImages().size() + images.size() > 6) {
            throw new BadRequestException("A product can have at most 6 photos");
        }

        JsonNode meta;
        try {
            meta = objectMapper.readTree(metaJson == null ? "[]" : metaJson);
        } catch (Exception e) {
            throw new BadRequestException("Invalid capture details");
        }
        if (!meta.isArray() || meta.size() != images.size()) {
            throw new BadRequestException("Every photo must include its live capture details");
        }

        boolean hasPrimary = product.getImages().stream().anyMatch(ProductImage::isPrimary);
        // Verify everything first so a bad photo does not leave a half-saved set
        List<ProductImage> verified = new ArrayList<>();
        for (int i = 0; i < images.size(); i++) {
            ProductImage img = captureVerifier.verifyAndBuild(
                    userId, product.getFarmer(), product, images.get(i), meta.get(i), !hasPrimary && i == 0);
            verified.add(img);
        }
        product.getImages().addAll(verified);
        productRepository.save(product);
    }

    // ------------------------------------------------------------------
    // Grouped marketplace ("one Tomato card, many farmers")
    // ------------------------------------------------------------------

    private static final Set<String> FILLER_WORDS = Set.of("fresh", "organic", "farm", "natural", "pure",
            "premium", "homegrown", "local", "desi", "hybrid", "country", "quality", "best");
    private static final Map<String, String> SYNONYMS = Map.of(
            "chilli", "chilly", "chili", "chilly", "eggplant", "brinjal",
            "ladyfinger", "okra", "bhindi", "okra");

    /** "Fresh Tomatoes" and "tomato" both become "tomato" so every farmer's listing lands in one group. */
    static String groupKeyOf(String name) {
        String cleaned = (name == null ? "" : name).toLowerCase(Locale.ROOT)
                .replaceAll("\\(.*?\\)", " ").replaceAll("[^a-z0-9 ]", " ").replaceAll("\\s+", " ").trim();
        List<String> kept = new ArrayList<>();
        for (String w : cleaned.split(" ")) {
            if (w.isBlank() || FILLER_WORDS.contains(w)) continue;
            kept.add(SYNONYMS.getOrDefault(singular(w), singular(w)));
        }
        if (kept.isEmpty()) {
            for (String w : cleaned.split(" ")) if (!w.isBlank()) kept.add(singular(w));
        }
        return String.join(" ", kept);
    }

    private static String singular(String w) {
        if (w.length() > 4 && w.endsWith("oes")) return w.substring(0, w.length() - 2);
        if (w.length() > 4 && w.endsWith("ies")) return w.substring(0, w.length() - 3) + "y";
        if (w.length() > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.substring(0, w.length() - 1);
        return w;
    }

    private static String titleCase(String key) {
        StringBuilder sb = new StringBuilder();
        for (String w : key.split(" ")) {
            if (w.isEmpty()) continue;
            if (sb.length() > 0) sb.append(' ');
            sb.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1));
        }
        return sb.toString();
    }

    private List<Product> activeProducts(String keyword, Long categoryId) {
        return productRepository.search((keyword == null || keyword.isBlank()) ? null : keyword,
                categoryId, null, null, null, org.springframework.data.domain.PageRequest.of(0, 1000)).getContent();
    }

    @Override
    @Transactional(readOnly = true, propagation = Propagation.REQUIRES_NEW)
    public List<ProductGroupDTO> getProductGroups(String keyword, Long categoryId) {
        Map<String, List<Product>> grouped = new LinkedHashMap<>();
        for (Product p : activeProducts(keyword, categoryId)) {
            grouped.computeIfAbsent(groupKeyOf(p.getName()), k -> new ArrayList<>()).add(p);
        }
        return grouped.entrySet().stream()
                .map(e -> buildGroup(e.getKey(), e.getValue()))
                .sorted(java.util.Comparator.comparing(ProductGroupDTO::getFarmerCount).reversed()
                        .thenComparing(ProductGroupDTO::getName))
                .toList();
    }

    @Override
    public ProductGroupDTO getProductGroup(String groupKey) {
        List<Product> members = activeProducts(null, null).stream()
                .filter(p -> groupKeyOf(p.getName()).equals(groupKeyOf(groupKey))).toList();
        if (members.isEmpty()) throw new ResourceNotFoundException("No products found for " + groupKey);
        return buildGroup(groupKeyOf(groupKey), members);
    }

    @Override
    public List<ProductDTO> getGroupListings(String groupKey, Double lat, Double lng) {
        String key = groupKeyOf(groupKey);
        return activeProducts(null, null).stream()
                .filter(p -> groupKeyOf(p.getName()).equals(key))
                .map(p -> toDTO(p, (lat != null && lng != null)
                        ? DistanceCalculator.distanceKm(lat, lng, p.getLatitude(), p.getLongitude()) : null, false))
                .sorted(Comparator.comparing(ProductDTO::getPrice))
                .collect(Collectors.toList());
    }

    private ProductGroupDTO buildGroup(String key, List<Product> members) {
        BigDecimal min = members.stream().map(Product::getPrice).min(Comparator.naturalOrder()).orElse(BigDecimal.ZERO);
        BigDecimal max = members.stream().map(Product::getPrice).max(Comparator.naturalOrder()).orElse(BigDecimal.ZERO);
        BigDecimal sum = members.stream().map(Product::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal avg = sum.divide(BigDecimal.valueOf(members.size()), 2, java.math.RoundingMode.HALF_UP);
        long farmers = members.stream().map(p -> p.getFarmer().getId()).distinct().count();

        String unit = members.stream().collect(Collectors.groupingBy(Product::getUnit, Collectors.counting()))
                .entrySet().stream().max(Map.Entry.comparingByValue()).map(Map.Entry::getKey).orElse("kg");

        // Prefer a live-captured photo as the group's cover image
        ProductImage cover = null;
        for (Product p : members) {
            for (ProductImage img : p.getImages()) {
                if (img.isLiveCapture()) { cover = img; break; }
                if (cover == null) cover = img;
            }
            if (cover != null && cover.isLiveCapture()) break;
        }

        Product first = members.get(0);
        return ProductGroupDTO.builder()
                .groupKey(key)
                .name(titleCase(key))
                .category(first.getCategory().getName())
                .categoryId(first.getCategory().getId())
                .unit(unit)
                .farmerCount((int) farmers)
                .listingCount(members.size())
                .minPrice(min).maxPrice(max).avgPrice(avg)
                .organicAvailable(members.stream().anyMatch(Product::isOrganic))
                .liveVerifiedAvailable(members.stream().anyMatch(p -> p.getImages().stream().anyMatch(ProductImage::isLiveCapture)))
                .imageDataUrl(cover == null ? null : imageService.toDataUrlDTO(cover).getDataUrl())
                .build();
    }

    private Product getOwnedProduct(Long farmerId, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (!product.getFarmer().getId().equals(farmerId)) {
            throw new BadRequestException("You do not own this product");
        }
        return product;
    }

    private ProductDTO toDTO(Product p, Double distanceKm, boolean includeImages) {
        FarmerProfile farmer = p.getFarmer();
        List<ProductImage> imgs = p.getImages();
        List<ProductImageDTO> imageDtos = includeImages
                ? imageService.toDataUrlDTOs(imgs)
                : imgs.stream().filter(ProductImage::isPrimary).findFirst()
                        .or(() -> imgs.stream().findFirst())
                        .map(i -> List.of(imageService.toDataUrlDTO(i)))
                        .orElse(List.of());
        return ProductDTO.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .category(p.getCategory().getName())
                .categoryId(p.getCategory().getId())
                .price(p.getPrice())
                .unit(p.getUnit())
                .minOrderQuantity(p.getMinOrderQuantity())
                .availableStock(p.getAvailableStock())
                .cultivationDate(p.getCultivationDate())
                .harvestDate(p.getHarvestDate())
                .expiryDate(p.getExpiryDate())
                .storageMethod(p.getStorageMethod())
                .farmingMethod(p.getFarmingMethod())
                .organic(p.isOrganic())
                .location(p.getLocation())
                .latitude(p.getLatitude())
                .longitude(p.getLongitude())
                .status(p.getStatus().name())
                .freshnessStatus(freshnessService.getStatus(p.getHarvestDate(), p.getExpiryDate()).name())
                .averageRating(p.getAverageRating())
                .viewCount(p.getViewCount())
                .orderCount(p.getOrderCount())
                .images(imageDtos)
                .liveVerified(imgs.stream().anyMatch(ProductImage::isLiveCapture))
                .locationMismatch(imgs.stream().anyMatch(ProductImage::isLocationMismatch))
                .farmerId(farmer.getId())
                .farmerName(farmer.getUser().getName())
                .farmName(farmer.getFarmName())
                .farmerVerificationStatus(farmer.getVerificationStatus().name())
                .farmerRating(farmer.getAverageRating())
                .distanceKm(distanceKm)
                .build();
    }
}
