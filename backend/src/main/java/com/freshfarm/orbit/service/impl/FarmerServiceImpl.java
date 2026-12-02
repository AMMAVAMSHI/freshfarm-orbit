package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.response.FarmerDTO;
import com.freshfarm.orbit.entity.FarmerProfile;
import com.freshfarm.orbit.entity.ProductImage;
import com.freshfarm.orbit.entity.enums.NotificationType;
import com.freshfarm.orbit.entity.enums.VerificationStatus;
import com.freshfarm.orbit.exception.BadRequestException;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.FarmerProfileRepository;
import com.freshfarm.orbit.repository.ProductRepository;
import com.freshfarm.orbit.repository.UserRepository;
import com.freshfarm.orbit.service.FarmerService;
import com.freshfarm.orbit.service.ImageService;
import com.freshfarm.orbit.service.NotificationService;
import com.freshfarm.orbit.util.DistanceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FarmerServiceImpl implements FarmerService {

    private final FarmerProfileRepository farmerProfileRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ImageService imageService;
    private final NotificationService notificationService;

    @Override
    public FarmerProfile getByUserId(Long userId) {
        return farmerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer profile not found"));
    }

    @Override
    public FarmerDTO getProfile(Long farmerId) {
        FarmerProfile farmer = farmerProfileRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));
        return toDTO(farmer, null, null);
    }

    @Override
    @Transactional
    public FarmerDTO updateProfile(Long farmerId, FarmerProfile updates) {
        FarmerProfile farmer = farmerProfileRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));

        if (updates.getFarmName() != null) farmer.setFarmName(updates.getFarmName());
        if (updates.getFarmAddress() != null) farmer.setFarmAddress(updates.getFarmAddress());
        if (updates.getVillage() != null) farmer.setVillage(updates.getVillage());
        if (updates.getDistrict() != null) farmer.setDistrict(updates.getDistrict());
        if (updates.getState() != null) farmer.setState(updates.getState());
        if (updates.getPincode() != null) farmer.setPincode(updates.getPincode());
        if (updates.getLatitude() != null) farmer.setLatitude(updates.getLatitude());
        if (updates.getLongitude() != null) farmer.setLongitude(updates.getLongitude());
        if (updates.getFarmingType() != null) farmer.setFarmingType(updates.getFarmingType());
        if (updates.getDescription() != null) farmer.setDescription(updates.getDescription());

        return toDTO(farmerProfileRepository.save(farmer), null, null);
    }

    @Override
    @Transactional
    public void uploadProfileImage(Long farmerId, MultipartFile image) {
        FarmerProfile farmer = farmerProfileRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));
        ProductImage stored = imageService.storeStandalone(image);
        farmer.setProfileImage(stored);
        farmerProfileRepository.save(farmer);
    }

    @Override
    public Page<FarmerDTO> getNearbyFarmers(Double lat, Double lng, Double radiusKm, Pageable pageable) {
        List<FarmerProfile> verified = farmerProfileRepository
                .findByVerificationStatus(VerificationStatus.VERIFIED, Pageable.unpaged())
                .getContent();

        double radius = radiusKm != null ? radiusKm : 50.0;

        List<FarmerDTO> result = verified.stream()
                .map(f -> {
                    Double distance = (lat != null && lng != null)
                            ? DistanceCalculator.distanceKm(lat, lng, f.getLatitude(), f.getLongitude())
                            : null;
                    return toDTO(f, distance, null);
                })
                .filter(dto -> lat == null || lng == null || (dto.getDistanceKm() != null && dto.getDistanceKm() <= radius))
                .sorted(Comparator.comparing(d -> d.getDistanceKm() == null ? Double.MAX_VALUE : d.getDistanceKm()))
                .toList();

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), result.size());
        List<FarmerDTO> pageContent = start >= result.size() ? List.of() : result.subList(start, end);

        return new PageImpl<>(pageContent, pageable, result.size());
    }

    @Override
    public Page<FarmerDTO> getPendingVerifications(Pageable pageable) {
        return farmerProfileRepository.findByVerificationStatus(VerificationStatus.PENDING, pageable)
                .map(f -> toDTO(f, null, null));
    }

    @Override
    @Transactional
    public FarmerDTO verifyFarmer(Long farmerId, String action, String remarks) {
        FarmerProfile farmer = farmerProfileRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));

        VerificationStatus newStatus;
        switch (action == null ? "" : action.toUpperCase()) {
            case "APPROVE" -> newStatus = VerificationStatus.VERIFIED;
            case "REJECT" -> newStatus = VerificationStatus.REJECTED;
            case "SUSPEND" -> newStatus = VerificationStatus.SUSPENDED;
            default -> throw new BadRequestException("Invalid verification action: " + action);
        }

        farmer.setVerificationStatus(newStatus);
        if (newStatus == VerificationStatus.VERIFIED) {
            farmer.setVerifiedAt(LocalDateTime.now());
        }
        farmerProfileRepository.save(farmer);

        notificationService.notify(
                farmer.getUser().getId(),
                NotificationType.VERIFICATION_RESULT,
                "Your farmer verification status is now: " + newStatus + (remarks != null ? (" - " + remarks) : ""),
                farmer.getId()
        );

        return toDTO(farmer, null, null);
    }

    @Override
    public Page<FarmerDTO> searchFarmers(String keyword, Pageable pageable) {
        Page<FarmerProfile> verified = farmerProfileRepository.findByVerificationStatus(VerificationStatus.VERIFIED, pageable);
        return verified.map(f -> toDTO(f, null, null));
    }

    private FarmerDTO toDTO(FarmerProfile f, Double distanceKm, Void unused) {
        long totalProducts = productRepository.countByFarmerId(f.getId());
        return FarmerDTO.builder()
                .id(f.getId())
                .userId(f.getUser().getId())
                .name(f.getUser().getName())
                .farmName(f.getFarmName())
                .farmAddress(f.getFarmAddress())
                .village(f.getVillage())
                .district(f.getDistrict())
                .state(f.getState())
                .verificationStatus(f.getVerificationStatus().name())
                .farmingType(f.getFarmingType() != null ? f.getFarmingType().name() : null)
                .description(f.getDescription())
                .latitude(f.getLatitude())
                .longitude(f.getLongitude())
                .averageRating(f.getAverageRating())
                .totalProducts(totalProducts)
                .distanceKm(distanceKm)
                .profileImageDataUrl(f.getProfileImage() != null ? imageService.toDataUrlDTO(f.getProfileImage()).getDataUrl() : null)
                .email(f.getUser().getEmail())
                .phone(f.getUser().getPhone())
                .registeredAt(f.getUser().getCreatedAt() != null ? f.getUser().getCreatedAt().toString() : null)
                .build();
    }
}
