package com.freshfarm.orbit.controller;

import com.freshfarm.orbit.dto.request.FarmerVerificationRequest;
import com.freshfarm.orbit.dto.response.*;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.ProductCategory;
import com.freshfarm.orbit.entity.ProductReport;
import com.freshfarm.orbit.entity.User;
import com.freshfarm.orbit.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final OrderService orderService;
    private final FarmerService farmerService;
    private final UserService userService;
    private final ProductService productService;
    private final CategoryService categoryService;
    private final ProductReportService productReportService;

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardDTO> dashboard() {
        return ResponseEntity.ok(orderService.getAdminDashboard());
    }

    // ---- Farmer verification ----

    @GetMapping("/farmers/pending")
    public ResponseEntity<Page<FarmerDTO>> pendingFarmers(@RequestParam(defaultValue = "0") int page,
                                                            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(farmerService.getPendingVerifications(PageRequest.of(page, size)));
    }

    @PutMapping("/farmers/{id}/verify")
    public ResponseEntity<FarmerDTO> verifyFarmer(@PathVariable Long id, @RequestBody FarmerVerificationRequest request) {
        return ResponseEntity.ok(farmerService.verifyFarmer(id, request.getAction(), request.getRemarks()));
    }

    // ---- User management ----

    @GetMapping("/users")
    public ResponseEntity<Page<User>> users(@RequestParam(required = false) String keyword,
                                             @RequestParam(required = false) String role,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(userService.search(keyword, role, PageRequest.of(page, size)));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<User> setUserStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        return ResponseEntity.ok(userService.setActive(id, body.getOrDefault("active", true)));
    }

    // ---- Category management ----

    @PostMapping("/categories")
    public ResponseEntity<ProductCategory> createCategory(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(categoryService.create(body.get("name"), body.get("description")));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ProductCategory> updateCategory(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(categoryService.update(id, (String) body.get("name"), (String) body.get("description"),
                (Boolean) body.getOrDefault("active", true)));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        categoryService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ---- Product moderation ----

    @GetMapping("/products")
    public ResponseEntity<Page<ProductDTO>> products(@RequestParam(required = false) Long categoryId,
                                                       @RequestParam(required = false) Long farmerId,
                                                       @RequestParam(defaultValue = "0") int page,
                                                       @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(productService.getAllForAdmin(categoryId, farmerId, PageRequest.of(page, size)));
    }

    @PutMapping("/products/{id}/status")
    public ResponseEntity<Void> setProductStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        productService.setStatus(id, body.get("status"));
        return ResponseEntity.ok().build();
    }

    // ---- Reported products ----

    @GetMapping("/reports")
    public ResponseEntity<Page<ProductReport>> reports(@RequestParam(defaultValue = "0") int page,
                                                         @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(productReportService.getOpenReports(PageRequest.of(page, size)));
    }

    @PutMapping("/reports/{id}/resolve")
    public ResponseEntity<Void> resolveReport(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        productReportService.resolve(id, (String) body.get("status"), Boolean.TRUE.equals(body.get("deactivateProduct")));
        return ResponseEntity.ok().build();
    }

    // ---- Orders ----

    @GetMapping("/orders")
    public ResponseEntity<?> allOrders(@RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "20") int size) {
        // Admin oversight: monitors all marketplace orders (delegated to farmer-scoped query per farmer if needed)
        return ResponseEntity.ok(orderService.getAdminDashboard());
    }
}
