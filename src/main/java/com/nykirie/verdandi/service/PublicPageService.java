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
            groups.add(new ServiceGroupResponse(category.name(), items));
        }
        var withoutCategory = services.stream()
            .filter(s -> s.categoryId() == null)
            .toList();
        groups.add(new ServiceGroupResponse("Other", withoutCategory));

        return groups.stream()
            .filter(group -> !group.services().isEmpty())
            .toList();

    }
}
