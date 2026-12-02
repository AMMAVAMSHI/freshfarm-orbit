package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.request.ProductReportRequest;
import com.freshfarm.orbit.entity.ProductReport;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ProductReportService {
    ProductReport report(Long userId, ProductReportRequest request);
    Page<ProductReport> getOpenReports(Pageable pageable);
    void resolve(Long reportId, String status, boolean deactivateProduct);
}
