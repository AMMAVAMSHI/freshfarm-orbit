package com.freshfarm.orbit.repository;

import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.enums.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.math.BigDecimal;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Page<Product> findByFarmerId(Long farmerId, Pageable pageable);
    Page<Product> findByFarmerIdAndStatusNot(Long farmerId, ProductStatus status, Pageable pageable);
    Page<Product> findByFarmerIdAndStatus(Long farmerId, ProductStatus status, Pageable pageable);

    /** Row lock used while placing an order so two checkouts cannot both take the last stock. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);

    Page<Product> findByStatus(ProductStatus status, Pageable pageable);

    Page<Product> findByCategoryIdAndStatus(Long categoryId, ProductStatus status, Pageable pageable);

    long countByStatus(ProductStatus status);

    java.util.List<Product> findByStatusInAndExpiryDateBefore(java.util.Collection<ProductStatus> statuses, java.time.LocalDate date);

    long countByFarmerId(Long farmerId);

    @Query("SELECT p FROM Product p WHERE p.status = 'ACTIVE' AND " +
            "(p.expiryDate IS NULL OR p.expiryDate >= CURRENT_DATE) AND " +
            "(:keyword IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.location) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
            "(:categoryId IS NULL OR p.category.id = :categoryId) AND " +
            "(:organic IS NULL OR p.organic = :organic) AND " +
            "(:minPrice IS NULL OR p.price >= :minPrice) AND " +
            "(:maxPrice IS NULL OR p.price <= :maxPrice)")
    Page<Product> search(@Param("keyword") String keyword,
                          @Param("categoryId") Long categoryId,
                          @Param("organic") Boolean organic,
                          @Param("minPrice") BigDecimal minPrice,
                          @Param("maxPrice") BigDecimal maxPrice,
                          Pageable pageable);

    Page<Product> findByStatusOrderByOrderCountDesc(ProductStatus status, Pageable pageable);

    Page<Product> findByStatusOrderByViewCountDesc(ProductStatus status, Pageable pageable);
}
