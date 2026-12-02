package com.freshfarm.orbit.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.freshfarm.orbit.entity.FarmerProfile;
import com.freshfarm.orbit.entity.Product;
import com.freshfarm.orbit.entity.ProductImage;
import com.freshfarm.orbit.exception.BadRequestException;
import com.freshfarm.orbit.repository.ProductImageRepository;
import com.freshfarm.orbit.util.DistanceCalculator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Iterator;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Anti-fake-image guard for product photos.
 *
 * Product photos must be captured live from the device camera inside the app. Each capture session
 * asks the server for a short-lived, single-use, HMAC-signed capture token. On upload the server checks:
 *   1. the token is genuine, belongs to this farmer, is fresh and has not been used before,
 *   2. the capture timestamp is recent and GPS coordinates are present and valid,
 *   3. the file really is a JPEG and its SHA-256 has never been used for another live capture,
 *   4. (hint only) whether the capture point is far from the farmer's registered farm.
 *
 * Honest limit: a server can never prove a pixel came from a lens. A determined attacker who scripts the
 * API can still send a doctored file together with a valid token. These checks make that far harder than a
 * plain file upload and leave an auditable trail (time, GPS, hash) that admins can review.
 */
@Component
public class CaptureVerifier {

    private static final long TOKEN_TTL_SECONDS = 15 * 60;
    private static final long MAX_CAPTURE_AGE_SECONDS = 15 * 60;
    private static final double MISMATCH_KM = 50.0;

    private final ProductImageRepository productImageRepository;
    private final byte[] secret;
    // nonce -> expiry epoch seconds (single-process replay protection)
    private final Map<String, Long> usedNonces = new ConcurrentHashMap<>();

    public CaptureVerifier(ProductImageRepository productImageRepository,
                           @Value("${app.jwt.secret}") String jwtSecret) {
        this.productImageRepository = productImageRepository;
        this.secret = ("capture:" + jwtSecret).getBytes(StandardCharsets.UTF_8);
    }

    /** Issues a signed token of the form base64url(userId|issuedAt|nonce).base64url(hmac). */
    public String issueToken(Long userId) {
        String payload = userId + "|" + Instant.now().getEpochSecond() + "|" + UUID.randomUUID();
        String body = Base64.getUrlEncoder().withoutPadding().encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        return body + "." + sign(body);
    }

    public long tokenTtlSeconds() {
        return TOKEN_TTL_SECONDS;
    }

    public ProductImage verifyAndBuild(Long userId, FarmerProfile farmer, Product product,
                                       MultipartFile file, JsonNode meta, boolean primary) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("No image file was provided");
        }
        if (file.getSize() > 5L * 1024 * 1024) {
            throw new BadRequestException("Image is too large. Maximum allowed size is 5MB");
        }
        if (meta == null || meta.isMissingNode() || meta.isNull()) {
            throw new BadRequestException("Live capture details are missing for an image. Please capture the photo with the in-app camera.");
        }

        consumeToken(userId, meta.path("token").asText(""));

        if (!meta.hasNonNull("latitude") || !meta.hasNonNull("longitude")) {
            throw new BadRequestException("Location is required. Allow location access and capture the photo again.");
        }
        double lat = meta.get("latitude").asDouble();
        double lng = meta.get("longitude").asDouble();
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180 || (lat == 0 && lng == 0)) {
            throw new BadRequestException("Invalid capture location.");
        }

        Instant capturedInstant;
        try {
            capturedInstant = Instant.parse(meta.path("capturedAt").asText(""));
        } catch (Exception e) {
            throw new BadRequestException("Invalid capture time.");
        }
        long ageSeconds = Instant.now().getEpochSecond() - capturedInstant.getEpochSecond();
        if (ageSeconds > MAX_CAPTURE_AGE_SECONDS || ageSeconds < -120) {
            throw new BadRequestException("This photo was not captured just now. Please capture it again.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new BadRequestException("Could not read the captured image.");
        }
        boolean jpeg = bytes.length > 3 && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8;
        if (!jpeg) {
            throw new BadRequestException("Captured image must be a camera JPEG.");
        }

        String hash = sha256(bytes);
        if (productImageRepository.existsByContentHashAndLiveCaptureTrue(hash)) {
            throw new BadRequestException("This exact photo has already been used on another listing.");
        }

        Double distance = DistanceCalculator.distanceKm(lat, lng, farmer.getLatitude(), farmer.getLongitude());
        boolean mismatch = distance != null && distance > MISMATCH_KM;

        return ProductImage.builder()
                .product(product)
                .imageBase64(Base64.getEncoder().encodeToString(bytes))
                .contentType("image/jpeg")
                .fileName("capture-" + capturedInstant.getEpochSecond() + ".jpg")
                .primary(primary)
                .liveCapture(true)
                .captureLatitude(lat)
                .captureLongitude(lng)
                .captureAccuracyM(meta.hasNonNull("accuracy") ? meta.get("accuracy").asDouble() : null)
                .capturedAt(LocalDateTime.ofInstant(capturedInstant, ZoneId.systemDefault()))
                .contentHash(hash)
                .locationMismatch(mismatch)
                .build();
    }

    private void consumeToken(Long userId, String token) {
        String[] parts = token.split("\\.");
        if (parts.length != 2 || !constantTimeEquals(sign(parts[0]), parts[1])) {
            throw new BadRequestException("Capture session is invalid. Please reopen the camera.");
        }
        String payload;
        try {
            payload = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Capture session is invalid. Please reopen the camera.");
        }
        String[] fields = payload.split("\\|");
        if (fields.length != 3 || !fields[0].equals(String.valueOf(userId))) {
            throw new BadRequestException("Capture session does not belong to this account.");
        }
        long issuedAt;
        try {
            issuedAt = Long.parseLong(fields[1]);
        } catch (NumberFormatException e) {
            throw new BadRequestException("Capture session is invalid. Please reopen the camera.");
        }
        long now = Instant.now().getEpochSecond();
        if (now - issuedAt > TOKEN_TTL_SECONDS) {
            throw new BadRequestException("Capture session expired. Please capture the photo again.");
        }

        purgeExpiredNonces(now);
        if (usedNonces.putIfAbsent(fields[2], issuedAt + TOKEN_TTL_SECONDS) != null) {
            throw new BadRequestException("This capture session was already used. Please capture the photo again.");
        }
    }

    private void purgeExpiredNonces(long now) {
        Iterator<Map.Entry<String, Long>> it = usedNonces.entrySet().iterator();
        while (it.hasNext()) {
            if (it.next().getValue() < now) it.remove();
        }
    }

    private String sign(String body) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(body.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Could not sign capture token", e);
        }
    }

    private boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }

    private String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
