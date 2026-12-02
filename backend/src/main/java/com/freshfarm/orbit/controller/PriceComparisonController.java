package com.freshfarm.orbit.controller;

import com.freshfarm.orbit.dto.response.PriceComparisonDTO;
import com.freshfarm.orbit.dto.response.ProductDTO;
import com.freshfarm.orbit.service.ProductService;
import com.freshfarm.orbit.util.DistanceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/price-comparison")
@RequiredArgsConstructor
public class PriceComparisonController {

    private final ProductService productService;

    @GetMapping
    public ResponseEntity<List<PriceComparisonDTO>> compare(@RequestParam String productName,
                                                              @RequestParam(required = false) Double lat,
                                                              @RequestParam(required = false) Double lng) {
        List<ProductDTO> matches = productService.searchMarketplace(
                productName, null, null, null, null, lat, lng, "price_low", PageRequest.of(0, 20)
        ).getContent();

        List<PriceComparisonDTO> result = matches.stream()
                .map(p -> PriceComparisonDTO.builder()
                        .productId(p.getId())
                        .productName(p.getName())
                        .farmerName(p.getFarmerName())
                        .farmName(p.getFarmName())
                        .price(p.getPrice())
                        .unit(p.getUnit())
                        .distanceKm(p.getDistanceKm())
                        .rating(p.getFarmerRating())
                        .build())
                .toList();

        return ResponseEntity.ok(result);
    }
}
