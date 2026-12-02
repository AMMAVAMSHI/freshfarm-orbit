package com.freshfarm.orbit.util;

import com.freshfarm.orbit.exception.BadRequestException;
import org.springframework.web.multipart.MultipartFile;

import java.util.Set;

public final class ImageValidator {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp"
    );

    private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024; // 5MB

    private ImageValidator() {
    }

    public static void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("No image file was provided");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new BadRequestException("Image is too large. Maximum allowed size is 5MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Unsupported image type. Allowed: JPG, JPEG, PNG, WEBP");
        }
    }
}
