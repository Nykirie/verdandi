package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.ServiceGroupResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PublicPageService {

    private final CategoryService categoryService;
    private final OfferedServiceService offeredServiceService;

    @Transactional(readOnly = true)
    public List<ServiceGroupResponse> getServiceGroups(UUID studioId) {
        var categories = categoryService.getVisibleCategoriesForStudio(studioId);
        var services = offeredServiceService.getAllServicesForStudio(studioId);

        List<ServiceGroupResponse> groups = new ArrayList<>();
        for (var category : categories) {
            var items = services.stream()
                .filter(service -> category.id().equals(service.categoryId()))
                .toList();
            if (!items.isEmpty()) {
                groups.add(new ServiceGroupResponse(category.name(), items));
            }
        }
        var withoutCategory = services.stream()
            .filter(service -> service.categoryId() == null)
            .toList();
        if (!withoutCategory.isEmpty()) {
            // "Other" only means something next to a category; alone the group has no name
            var name = groups.isEmpty() ? "" : "Other";
            groups.add(new ServiceGroupResponse(name, withoutCategory));
        }
        return List.copyOf(groups);
    }
}
