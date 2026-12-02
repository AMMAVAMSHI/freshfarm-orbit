package com.freshfarm.orbit.service;

import com.freshfarm.orbit.entity.ProductCategory;

import java.util.List;

public interface CategoryService {
    ProductCategory create(String name, String description);
    ProductCategory update(Long id, String name, String description, boolean active);
    void delete(Long id);
    List<ProductCategory> getAll();
}
