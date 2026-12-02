package com.freshfarm.orbit.seed;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * One-time, idempotent fixes for databases created by an older version (ddl-auto=update never alters existing columns):
 *  - Hibernate 6 + MySQL creates enum(...) columns for @Enumerated(STRING); the new EXPIRED status and PRODUCT_EXPIRED
 *    notification type would be rejected, so those columns are widened to VARCHAR.
 *  - product_images rows created before live-capture existed get explicit false values.
 * Every statement is best-effort: failures (already done, other database) are ignored.
 */
@Slf4j
@Component
@Order(0)
@RequiredArgsConstructor
public class SchemaRepair implements CommandLineRunner {

    private final JdbcTemplate jdbc;

    @Override
    public void run(String... args) {
        attempt("ALTER TABLE products MODIFY COLUMN status VARCHAR(30)");
        attempt("ALTER TABLE notifications MODIFY COLUMN type VARCHAR(40) NOT NULL");
        attempt("UPDATE product_images SET live_capture = 0 WHERE live_capture IS NULL");
        attempt("UPDATE product_images SET location_mismatch = 0 WHERE location_mismatch IS NULL");
    }

    private void attempt(String sql) {
        try {
            jdbc.execute(sql);
        } catch (Exception e) {
            log.debug("Schema repair skipped ({}): {}", sql, e.getMessage());
        }
    }
}
