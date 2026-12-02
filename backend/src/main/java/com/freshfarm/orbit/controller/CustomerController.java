package com.freshfarm.orbit.controller;

import com.freshfarm.orbit.dto.request.*;
import com.freshfarm.orbit.dto.response.*;
import com.freshfarm.orbit.entity.CustomerProfile;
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
import java.util.Map;

@RestController
@RequestMapping("/customer")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;
    private final CartService cartService;
    private final WishlistService wishlistService;
    private final OrderService orderService;
    private final ReviewService reviewService;
    private final ChatService chatService;
    private final NotificationService notificationService;
    private final ProductReportService productReportService;
    private final AIService aiService;

    private Long resolveCustomerId(UserPrincipal principal) {
        return customerService.getByUserId(principal.getId()).getId();
    }

    // ---- Profile ----

    @GetMapping("/profile")
    public ResponseEntity<CustomerProfile> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(customerService.getByUserId(principal.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<CustomerProfile> updateProfile(@AuthenticationPrincipal UserPrincipal principal,
                                                           @RequestBody CustomerProfile updates) {
        return ResponseEntity.ok(customerService.updateProfile(resolveCustomerId(principal), updates));
    }

    @PostMapping(value = "/profile/image", consumes = "multipart/form-data")
    public ResponseEntity<Void> uploadProfileImage(@AuthenticationPrincipal UserPrincipal principal,
                                                     @RequestParam("image") MultipartFile image) {
        customerService.uploadProfileImage(resolveCustomerId(principal), image);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/dashboard")
    public ResponseEntity<CustomerDashboardDTO> dashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.getCustomerDashboard(resolveCustomerId(principal)));
    }

    // ---- Cart ----

    @GetMapping("/cart")
    public ResponseEntity<List<CartItemDTO>> getCart(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(cartService.getCart(resolveCustomerId(principal)));
    }

    @PostMapping("/cart")
    public ResponseEntity<CartItemDTO> addToCart(@AuthenticationPrincipal UserPrincipal principal,
                                                   @Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.addOrUpdateItem(resolveCustomerId(principal), request.getProductId(), request.getQuantity()));
    }

    @DeleteMapping("/cart/{productId}")
    public ResponseEntity<Void> removeFromCart(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long productId) {
        cartService.removeItem(resolveCustomerId(principal), productId);
        return ResponseEntity.noContent().build();
    }

    // ---- Wishlist ----

    @GetMapping("/wishlist")
    public ResponseEntity<List<ProductDTO>> getWishlist(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(wishlistService.getWishlist(resolveCustomerId(principal)));
    }

    @PostMapping("/wishlist/{productId}")
    public ResponseEntity<Void> addToWishlist(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long productId) {
        wishlistService.addToWishlist(resolveCustomerId(principal), productId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/wishlist/{productId}")
    public ResponseEntity<Void> removeFromWishlist(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long productId) {
        wishlistService.removeFromWishlist(resolveCustomerId(principal), productId);
        return ResponseEntity.noContent().build();
    }

    // ---- Orders ----

    @PostMapping("/orders")
    public ResponseEntity<OrderDTO> placeOrder(@AuthenticationPrincipal UserPrincipal principal,
                                                @Valid @RequestBody OrderRequest request) {
        return ResponseEntity.ok(orderService.placeOrder(resolveCustomerId(principal), request.getDeliveryAddress()));
    }

    @GetMapping("/orders")
    public ResponseEntity<Page<OrderDTO>> myOrders(@AuthenticationPrincipal UserPrincipal principal,
                                                     @RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(orderService.getCustomerOrders(resolveCustomerId(principal), PageRequest.of(page, size)));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<OrderDTO> getOrder(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return ResponseEntity.ok(orderService.getCustomerOrder(resolveCustomerId(principal), id));
    }

    @PostMapping("/orders/{id}/cancel")
    public ResponseEntity<Void> cancelOrder(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        orderService.cancelOrder(resolveCustomerId(principal), id);
        return ResponseEntity.ok().build();
    }

    // ---- Reviews ----

    @PostMapping("/reviews")
    public ResponseEntity<ReviewDTO> addReview(@AuthenticationPrincipal UserPrincipal principal,
                                                @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.ok(reviewService.addReview(resolveCustomerId(principal), request));
    }

    // ---- Chat ----

    @PostMapping("/conversations")
    public ResponseEntity<ConversationDTO> startConversation(@AuthenticationPrincipal UserPrincipal principal,
                                                               @RequestBody Map<String, Long> body) {
        return ResponseEntity.ok(chatService.getOrCreateConversation(resolveCustomerId(principal), body.get("farmerId"), body.get("productId")));
    }

    @GetMapping("/conversations")
    public ResponseEntity<?> conversations(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(chatService.getConversationsForCustomer(resolveCustomerId(principal)));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<?> messages(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return ResponseEntity.ok(chatService.getMessagesForUser(id, principal.getId()));
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<?> sendMessage(@AuthenticationPrincipal UserPrincipal principal,
                                          @PathVariable Long id,
                                          @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(chatService.sendMessage(principal.getId(), id, body.get("content")));
    }

    // ---- Notifications ----

    @GetMapping("/notifications")
    public ResponseEntity<?> notifications(@AuthenticationPrincipal UserPrincipal principal,
                                            @RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(notificationService.getForUser(principal.getId(), PageRequest.of(page, size)));
    }

    // ---- Product Report ----

    @PostMapping("/reports")
    public ResponseEntity<Void> reportProduct(@AuthenticationPrincipal UserPrincipal principal,
                                               @Valid @RequestBody ProductReportRequest request) {
        productReportService.report(principal.getId(), request);
        return ResponseEntity.ok().build();
    }

    // ---- AI Assistant ----

    @PostMapping("/ai/chat")
    public ResponseEntity<AIChatResponse> aiChat(@AuthenticationPrincipal UserPrincipal principal,
                                                  @Valid @RequestBody AIChatRequest request) {
        Long customerId = principal != null ? resolveCustomerId(principal) : null;
        return ResponseEntity.ok(aiService.chat(customerId, request.getMessage()));
    }
}
