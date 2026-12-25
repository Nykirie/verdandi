package com.nykirie.verdandi.dto;

import com.nykirie.verdandi.entity.ServiceCategory;

import java.util.UUID;

public record ServiceCategoryResponse(UUID id, String name, boolean active) {

    public static ServiceCategoryResponse from(ServiceCategory category) {
        return new ServiceCategoryResponse(category.getId(), category.getName(), category.isActive());
    }
}
