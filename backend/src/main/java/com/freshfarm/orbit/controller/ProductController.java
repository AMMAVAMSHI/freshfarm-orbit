package com.freshfarm.orbit.controller;

import com.freshfarm.orbit.dto.response.GroupPriceComparisonDTO;
import com.freshfarm.orbit.dto.response.PriceInsightDTO;
import com.freshfarm.orbit.dto.response.ProductDTO;
import com.freshfarm.orbit.dto.response.ProductGroupDTO;
import com.freshfarm.orbit.service.PriceInsightService;
import com.freshfarm.orbit.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final PriceInsightService priceInsightService;

    @GetMapping
    public ResponseEntity<Page<ProductDTO>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean organic,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false, defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        return ResponseEntity.ok(productService.searchMarketplace(keyword, categoryId, organic, minPrice, maxPrice, lat, lng, sort, pageRequest));
    }

    /** One entry per product name (all farmers' tomatoes collapsed into a single "Tomato" card). */
    @GetMapping("/groups")
    public ResponseEntity<java.util.List<ProductGroupDTO>> groups(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId) {
        return ResponseEntity.ok(productService.getProductGroups(keyword, categoryId));
    }

    @GetMapping("/groups/{groupKey}")
    public ResponseEntity<java.util.Map<String, Object>> groupDetail(
            @PathVariable String groupKey,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng) {
        return ResponseEntity.ok(java.util.Map.of(
                "group", productService.getProductGroup(groupKey),
                "listings", productService.getGroupListings(groupKey, lat, lng)));
    }

    /** One AI market estimate for the product plus every farmer's price measured against it. */
    @GetMapping("/groups/{groupKey}/price-compare")
    public ResponseEntity<GroupPriceComparisonDTO> groupPriceCompare(@PathVariable String groupKey,
                                                                      @RequestParam(required = false) String location) {
        return ResponseEntity.ok(priceInsightService.compareGroup(groupKey, location));
    }

    /** AI + marketplace comparison of one listing's price against the market. */
    @GetMapping("/{id}/price-insight")
    public ResponseEntity<PriceInsightDTO> priceInsight(@PathVariable Long id) {
        ProductDTO p = productService.getProduct(id, false);
        return ResponseEntity.ok(priceInsightService.analyze(p.getName(), p.getPrice(), p.getUnit(), p.getLocation(), p.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> get(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProduct(id, true));
    }

    @GetMapping("/recommended")
    public ResponseEntity<?> recommended(@RequestParam(required = false) Long customerId,
                                          @RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(productService.recommendedForCustomer(customerId, limit));
    }
}
