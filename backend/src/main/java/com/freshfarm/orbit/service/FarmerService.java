package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.FarmerDTO;
import com.freshfarm.orbit.entity.FarmerProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface FarmerService {
    FarmerProfile getByUserId(Long userId);
    FarmerDTO getProfile(Long farmerId);
    FarmerDTO updateProfile(Long farmerId, FarmerProfile updates);
    void uploadProfileImage(Long farmerId, MultipartFile image);
    Page<FarmerDTO> getNearbyFarmers(Double lat, Double lng, Double radiusKm, Pageable pageable);
    Page<FarmerDTO> getPendingVerifications(Pageable pageable);
    FarmerDTO verifyFarmer(Long farmerId, String action, String remarks);
    Page<FarmerDTO> searchFarmers(String keyword, Pageable pageable);
}
