package com.freshfarm.orbit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductImageDTO {
    private Long id;
    private String dataUrl; // data:image/jpeg;base64,....
    private boolean primary;

    // Provenance of camera-captured photos (null/false for legacy or seeded images)
    private boolean liveCapture;
    private Double captureLatitude;
    private Double captureLongitude;
    private java.time.LocalDateTime capturedAt;
    private boolean locationMismatch;
}
