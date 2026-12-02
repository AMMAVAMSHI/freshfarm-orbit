package com.freshfarm.orbit.service.impl;

import org.springframework.transaction.annotation.Transactional;
import com.freshfarm.orbit.entity.ProductCategory;
import com.freshfarm.orbit.exception.DuplicateResourceException;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.ProductCategoryRepository;
import com.freshfarm.orbit.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final ProductCategoryRepository categoryRepository;

    @Override
    public ProductCategory create(String name, String description) {
        categoryRepository.findByNameIgnoreCase(name).ifPresent(c -> {
            throw new DuplicateResourceException("Category already exists: " + name);
        });
        return categoryRepository.save(ProductCategory.builder()
                .name(name).description(description).active(true).build());
    }

    @Override
    public ProductCategory update(Long id, String name, String description, boolean active) {
        ProductCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        category.setName(name);
        category.setDescription(description);
        category.setActive(active);
        return categoryRepository.save(category);
    }

    @Override
    public void delete(Long id) {
        categoryRepository.deleteById(id);
    }

    @Override
    public List<ProductCategory> getAll() {
        return categoryRepository.findAll();
    }
}
