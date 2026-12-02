package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.entity.CustomerProfile;
import com.freshfarm.orbit.entity.ProductImage;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.CustomerProfileRepository;
import com.freshfarm.orbit.service.CustomerService;
import com.freshfarm.orbit.service.ImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerServiceImpl implements CustomerService {

    private final CustomerProfileRepository customerProfileRepository;
    private final ImageService imageService;

    @Override
    public CustomerProfile getByUserId(Long userId) {
        return customerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));
    }

    @Override
    @Transactional
    public CustomerProfile updateProfile(Long customerId, CustomerProfile updates) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        if (updates.getAddress() != null) customer.setAddress(updates.getAddress());
        if (updates.getCity() != null) customer.setCity(updates.getCity());
        if (updates.getState() != null) customer.setState(updates.getState());
        if (updates.getPincode() != null) customer.setPincode(updates.getPincode());
        if (updates.getLatitude() != null) customer.setLatitude(updates.getLatitude());
        if (updates.getLongitude() != null) customer.setLongitude(updates.getLongitude());

        return customerProfileRepository.save(customer);
    }

    @Override
    @Transactional
    public void uploadProfileImage(Long customerId, MultipartFile image) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        ProductImage stored = imageService.storeStandalone(image);
        customer.setProfileImage(stored);
        customerProfileRepository.save(customer);
    }
}
