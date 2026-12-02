package com.freshfarm.orbit.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Reusable image-storage entity.
 * Used for product images, farmer profile images and customer profile images.
 * The image is stored as a Base64 string in a MySQL LONGTEXT column.
 */
@Entity
@Table(name = "product_images")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Nullable - only set when the image belongs to a product
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    @JsonIgnore
    private Product product;

    // Base64-encoded image bytes (no "data:" prefix) stored in MySQL LONGTEXT
    @Lob
    @Column(name = "image_base64", columnDefinition = "LONGTEXT", nullable = false)
    @JsonIgnore
    private String imageBase64;

    @Column(name = "content_type", nullable = false)
    private String contentType;

    @Column(name = "file_name")
    private String fileName;

    @Column(name = "is_primary")
    @Builder.Default
    private boolean primary = false;

    // ---- Live-capture provenance (set only for camera-captured product photos) ----
    // Wrapper type on purpose: rows created before this column existed hold NULL, and a primitive would crash on load
    @Column(name = "live_capture", columnDefinition = "boolean default false")
    @Builder.Default
    private Boolean liveCapture = false;

    @Column(name = "capture_latitude")
    private Double captureLatitude;

    @Column(name = "capture_longitude")
    private Double captureLongitude;

    @Column(name = "capture_accuracy_m")
    private Double captureAccuracyM;

    @Column(name = "captured_at")
    private LocalDateTime capturedAt;

    // SHA-256 of the image bytes - used to reject the same photo being reused across listings
    @Column(name = "content_hash", length = 64)
    @JsonIgnore
    private String contentHash;

    // True when the capture point is far from the farmer's registered farm location (admin review hint)
    @Column(name = "location_mismatch", columnDefinition = "boolean default false")
    @Builder.Default
    private Boolean locationMismatch = false;

    public boolean isLiveCapture() { return Boolean.TRUE.equals(liveCapture); }
    public boolean isLocationMismatch() { return Boolean.TRUE.equals(locationMismatch); }

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
