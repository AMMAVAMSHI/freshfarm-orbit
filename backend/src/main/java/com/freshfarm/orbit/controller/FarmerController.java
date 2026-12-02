package com.freshfarm.orbit.controller;

import com.freshfarm.orbit.dto.request.ProductRequest;
import com.freshfarm.orbit.dto.response.*;
import com.freshfarm.orbit.entity.FarmerProfile;
import com.freshfarm.orbit.security.UserPrincipal;
import com.freshfarm.orbit.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * All endpoints here operate on the authenticated farmer's own resources.
 * Security is enforced both by role (ROLE_FARMER, see SecurityConfig) and by
 * resolving the farmerProfile from the authenticated user - farmers can never
 * pass another farmer's id to modify someone else's data.
 */
@RestController
@RequestMapping("/farmer")
@RequiredArgsConstructor
public class FarmerController {

    private final FarmerService farmerService;
    private final ProductService productService;
    private final OrderService orderService;
    private final ChatService chatService;
    private final NotificationService notificationService;
    private final PriceInsightService priceInsightService;

    private Long resolveFarmerId(UserPrincipal principal) {
        return farmerService.getByUserId(principal.getId()).getId();
    }

    @GetMapping("/profile")
    public ResponseEntity<FarmerDTO> getMyProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(farmerService.getProfile(resolveFarmerId(principal)));
    }

    @PutMapping("/profile")
    public ResponseEntity<FarmerDTO> updateProfile(@AuthenticationPrincipal UserPrincipal principal,
                                                     @RequestBody FarmerProfile updates) {
        return ResponseEntity.ok(farmerService.updateProfile(resolveFarmerId(principal), updates));
    }

    @PostMapping(value = "/profile/image", consumes = "multipart/form-data")
    public ResponseEntity<Void> uploadProfileImage(@AuthenticationPrincipal UserPrincipal principal,
                                                     @RequestParam("image") MultipartFile image) {
        farmerService.uploadProfileImage(resolveFarmerId(principal), image);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/dashboard")
    public ResponseEntity<FarmerDashboardDTO> dashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.getFarmerDashboard(resolveFarmerId(principal)));
    }

    // ---- Products ----

    @PostMapping("/products")
    public ResponseEntity<ProductDTO> createProduct(@AuthenticationPrincipal UserPrincipal principal,
                                                      @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.createProduct(resolveFarmerId(principal), request));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductDTO> updateProduct(@AuthenticationPrincipal UserPrincipal principal,
                                                      @PathVariable Long id,
                                                      @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.updateProduct(resolveFarmerId(principal), id, request));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        productService.deleteProduct(resolveFarmerId(principal), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/products/{id}/images", consumes = "multipart/form-data")
    public ResponseEntity<Void> addImages(@AuthenticationPrincipal UserPrincipal principal,
                                           @PathVariable Long id,
                                           @RequestParam("images") List<MultipartFile> images) {
        // Gallery/file uploads are disabled on purpose: product photos must be captured live
        // (see /captured-images) so farmers cannot list stock photos or someone else's pictures.
        throw new com.freshfarm.orbit.exception.BadRequestException(
                "Gallery uploads are disabled. Capture product photos with the in-app camera.");
    }

    /** Step 1 of a camera capture session: a short-lived, single-use token that must accompany each photo. */
    @GetMapping("/capture-token")
    public ResponseEntity<java.util.Map<String, Object>> captureToken(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(java.util.Map.of(
                "token", productService.issueCaptureToken(principal.getId()),
                "expiresInSeconds", 15 * 60));
    }

    /** Camera-only upload: each photo carries GPS, timestamp and a capture token (see CaptureVerifier). */
    @PostMapping(value = "/products/{id}/captured-images", consumes = "multipart/form-data")
    public ResponseEntity<Void> addCapturedImages(@AuthenticationPrincipal UserPrincipal principal,
                                                   @PathVariable Long id,
                                                   @RequestParam("images") List<MultipartFile> images,
                                                   @RequestParam("meta") String meta) {
        productService.addCapturedImages(resolveFarmerId(principal), principal.getId(), id, images, meta);
        return ResponseEntity.ok().build();
    }

    /** Farmer-side AI check: how does the price I am about to list compare with the market? */
    @PostMapping("/ai/price-check")
    public ResponseEntity<PriceInsightDTO> priceCheck(@RequestBody java.util.Map<String, Object> body) {
        String name = String.valueOf(body.getOrDefault("name", "")).trim();
        if (name.isEmpty()) throw new com.freshfarm.orbit.exception.BadRequestException("Product name is required");
        java.math.BigDecimal price;
        try {
            price = new java.math.BigDecimal(String.valueOf(body.get("price")));
        } catch (Exception e) {
            throw new com.freshfarm.orbit.exception.BadRequestException("A valid price is required");
        }
        String unit = String.valueOf(body.getOrDefault("unit", "kg"));
        Object loc = body.get("location");
        return ResponseEntity.ok(priceInsightService.analyze(name, price, unit, loc == null ? null : String.valueOf(loc), null));
    }

    @GetMapping("/products")
    public ResponseEntity<Page<ProductDTO>> myProducts(@AuthenticationPrincipal UserPrincipal principal,
                                                         @RequestParam(defaultValue = "0") int page,
                                                         @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(productService.getFarmerProducts(resolveFarmerId(principal), PageRequest.of(page, size)));
    }

    // ---- Orders ----

    @GetMapping("/orders")
    public ResponseEntity<Page<OrderDTO>> myOrders(@AuthenticationPrincipal UserPrincipal principal,
                                                     @RequestParam(required = false) String status,
                                                     @RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(orderService.getFarmerOrders(resolveFarmerId(principal), status, PageRequest.of(page, size)));
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<OrderDTO> updateOrderStatus(@AuthenticationPrincipal UserPrincipal principal,
                                                        @PathVariable Long id,
                                                        @RequestBody java.util.Map<String, String> body) {
        return ResponseEntity.ok(orderService.updateStatus(resolveFarmerId(principal), id, body.get("status")));
    }

    // ---- Chat ----

    @GetMapping("/conversations")
    public ResponseEntity<?> conversations(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(chatService.getConversationsForFarmer(resolveFarmerId(principal)));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<?> messages(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return ResponseEntity.ok(chatService.getMessagesForUser(id, principal.getId()));
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<?> sendMessage(@AuthenticationPrincipal UserPrincipal principal,
                                          @PathVariable Long id,
                                          @RequestBody java.util.Map<String, String> body) {
        return ResponseEntity.ok(chatService.sendMessage(principal.getId(), id, body.get("content")));
    }

    // ---- Notifications ----

    @GetMapping("/notifications")
    public ResponseEntity<?> notifications(@AuthenticationPrincipal UserPrincipal principal,
                                            @RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(notificationService.getForUser(principal.getId(), PageRequest.of(page, size)));
    }
}
