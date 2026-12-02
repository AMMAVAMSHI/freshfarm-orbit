package com.freshfarm.orbit.service;

import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.enums.NotificationType;
import com.freshfarm.orbit.entity.enums.ProductStatus;
import com.freshfarm.orbit.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Marks listings whose expiry date has passed as EXPIRED and tells the farmer to remove them.
 * Runs shortly after start-up and then every hour. A listing is only flagged once (the status change is the
 * marker), so farmers are not spammed. Expired items are already hidden from marketplace search by the query itself,
 * so customers never see them even before this job runs.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ProductExpiryJob {

    private final ProductRepository productRepository;
    private final NotificationService notificationService;

    @Scheduled(initialDelay = 15_000, fixedDelay = 3_600_000)
    @Transactional
    public void flagExpiredProducts() {
        List<Product> expired = productRepository.findByStatusInAndExpiryDateBefore(
                List.of(ProductStatus.ACTIVE, ProductStatus.OUT_OF_STOCK, ProductStatus.INACTIVE), LocalDate.now());
        for (Product p : expired) {
            p.setStatus(ProductStatus.EXPIRED);
            productRepository.save(p);
            notificationService.notify(p.getFarmer().getUser().getId(), NotificationType.PRODUCT_EXPIRED,
                    "Item expired: \"" + p.getName() + "\" passed its expiry date (" + p.getExpiryDate()
                            + "). It is no longer shown to customers. Please remove it from your products.",
                    p.getId());
        }
        if (!expired.isEmpty()) log.info("Flagged {} expired product(s)", expired.size());
    }
}
