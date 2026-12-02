package com.freshfarm.orbit.repository;

import com.freshfarm.orbit.entity.ProductReport;
import com.freshfarm.orbit.entity.enums.ReportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductReportRepository extends JpaRepository<ProductReport, Long> {
    Page<ProductReport> findByStatus(ReportStatus status, Pageable pageable);
    long countByStatus(ReportStatus status);
}
