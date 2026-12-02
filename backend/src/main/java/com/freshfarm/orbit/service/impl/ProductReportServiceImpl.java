package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.request.ProductReportRequest;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.ProductReport;
import com.freshfarm.orbit.entity.User;
import com.freshfarm.orbit.entity.enums.NotificationType;
import com.freshfarm.orbit.entity.enums.ProductStatus;
import com.freshfarm.orbit.entity.enums.ReportReason;
import com.freshfarm.orbit.entity.enums.ReportStatus;
import com.freshfarm.orbit.entity.enums.Role;
import com.freshfarm.orbit.exception.BadRequestException;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.ProductRepository;
import com.freshfarm.orbit.repository.ProductReportRepository;
import com.freshfarm.orbit.repository.UserRepository;
import com.freshfarm.orbit.service.NotificationService;
import com.freshfarm.orbit.service.ProductReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductReportServiceImpl implements ProductReportService {

    private final ProductReportRepository productReportRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public ProductReport report(Long userId, ProductReportRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        User reporter = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ReportReason reason;
        try {
            reason = ReportReason.valueOf(request.getReason().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid report reason");
        }

        ProductReport report = ProductReport.builder()
                .product(product)
                .reportedBy(reporter)
                .reason(reason)
                .details(request.getDetails())
                .status(ReportStatus.OPEN)
                .build();
        report = productReportRepository.save(report);

        userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ADMIN)
                .forEach(admin -> notificationService.notify(admin.getId(), NotificationType.PRODUCT_REPORTED,
                        "Product \"" + product.getName() + "\" was reported: " + reason, product.getId()));

        return report;
    }

    @Override
    public Page<ProductReport> getOpenReports(Pageable pageable) {
        return productReportRepository.findByStatus(ReportStatus.OPEN, pageable);
    }

    @Override
    @Transactional
    public void resolve(Long reportId, String status, boolean deactivateProduct) {
        ProductReport report = productReportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));

        try {
            report.setStatus(ReportStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid report status");
        }
        productReportRepository.save(report);

        if (deactivateProduct) {
            Product product = report.getProduct();
            product.setStatus(ProductStatus.INACTIVE);
            productRepository.save(product);
        }
    }
}
