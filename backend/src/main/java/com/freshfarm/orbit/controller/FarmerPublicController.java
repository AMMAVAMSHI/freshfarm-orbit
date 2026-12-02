package com.freshfarm.orbit.controller;

import com.freshfarm.orbit.dto.response.FarmerDTO;
import com.freshfarm.orbit.dto.response.ProductDTO;
import com.freshfarm.orbit.service.FarmerService;
import com.freshfarm.orbit.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Publicly viewable farmer information - profiles, nearby discovery, and search.
 */
@RestController
@RequestMapping("/farmers")
@RequiredArgsConstructor
public class FarmerPublicController {

    private final FarmerService farmerService;
    private final ProductService productService;

    @GetMapping("/{id}")
    public ResponseEntity<FarmerDTO> getProfile(@PathVariable Long id) {
        return ResponseEntity.ok(farmerService.getProfile(id));
    }

    @GetMapping("/{id}/products")
    public ResponseEntity<Page<ProductDTO>> getProducts(@PathVariable Long id,
                                                          @RequestParam(defaultValue = "0") int page,
                                                          @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(productService.getPublicFarmerProducts(id, PageRequest.of(page, size)));
    }

    @GetMapping("/nearby")
    public ResponseEntity<Page<FarmerDTO>> nearby(@RequestParam(required = false) Double lat,
                                                    @RequestParam(required = false) Double lng,
                                                    @RequestParam(required = false) Double radiusKm,
                                                    @RequestParam(defaultValue = "0") int page,
                                                    @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(farmerService.getNearbyFarmers(lat, lng, radiusKm, PageRequest.of(page, size)));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<FarmerDTO>> search(@RequestParam(required = false) String keyword,
                                                    @RequestParam(defaultValue = "0") int page,
                                                    @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(farmerService.searchFarmers(keyword, PageRequest.of(page, size)));
    }
}
