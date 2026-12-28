package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.ReorderCategoriesRequest;
import com.nykirie.verdandi.dto.ServiceCategoryRequest;
import com.nykirie.verdandi.dto.ServiceCategoryResponse;
import com.nykirie.verdandi.dto.VisibilityRequest;
import com.nykirie.verdandi.entity.ServiceCategory;
import com.nykirie.verdandi.exception.CategoryExistsException;
import com.nykirie.verdandi.exception.CategoryNotFoundException;
import com.nykirie.verdandi.exception.ServiceListChangedException;
import com.nykirie.verdandi.repository.ServiceCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final StudioService studioService;
    private final ServiceCategoryRepository repository;

    @Transactional(readOnly = true)
    public List<ServiceCategoryResponse> getCategories(UUID ownerId) {
        return repository.findAllByStudioIdOrderBySortOrder(getStudioIdByOwnerId(ownerId)).stream()
            .map(ServiceCategoryResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceCategoryResponse> getVisibleCategoriesForStudio(UUID studioId) {
        return repository.findAllByStudioIdOrderBySortOrder(studioId).stream()
            .filter(ServiceCategory::isActive)
            .map(ServiceCategoryResponse::from)
            .toList();
    }


    @Transactional
    public ServiceCategoryResponse addCategory(UUID ownerId, ServiceCategoryRequest request) {
        UUID studioId = getStudioIdByOwnerId(ownerId);
        String name = request.name().strip();
        if (repository.findByStudioIdAndNameIgnoreCase(studioId, name).isPresent()) {
            throw new CategoryExistsException();
        }
        ServiceCategory category = new ServiceCategory(studioId, name, repository.findMaxSortOrder(studioId) + 1);
        return ServiceCategoryResponse.from(repository.save(category));
    }

    @Transactional
    public ServiceCategoryResponse renameCategory(UUID ownerId, UUID categoryId, ServiceCategoryRequest request) {
        UUID studioId = getStudioIdByOwnerId(ownerId);
        ServiceCategory category = findServiceCategory(studioId, categoryId);
        String name = request.name().strip();
        boolean taken = repository.findByStudioIdAndNameIgnoreCase(studioId, name)
            .filter(other -> !other.equals(category))
            .isPresent();
        if (taken) {
            throw new CategoryExistsException();
        }
        category.setName(name);
        return ServiceCategoryResponse.from(category);
    }

    @Transactional
    public void setCategoryVisibility(UUID ownerId, UUID categoryId, VisibilityRequest request) {
        findServiceCategory(getStudioIdByOwnerId(ownerId), categoryId).setActive(request.isActive());
    }

    /** The services of the category stay, without a category. */
    @Transactional
    public void removeCategory(UUID ownerId, UUID categoryId) {
        repository.delete(findServiceCategory(getStudioIdByOwnerId(ownerId), categoryId));
    }

    @Transactional
    public void reorderCategories(UUID ownerId, ReorderCategoriesRequest request) {
        Map<UUID, ServiceCategory> categories = repository
            .findAllByStudioIdOrderBySortOrder(getStudioIdByOwnerId(ownerId)).stream()
            .collect(Collectors.toMap(ServiceCategory::getId, Function.identity()));
        List<UUID> ids = request.categoryIds();
        if (!categories.keySet().containsAll(ids)) {
            throw new CategoryNotFoundException();
        }
        // a partial or repeated list would leave two categories in the same place
        if (ids.size() != categories.size() || Set.copyOf(ids).size() != ids.size()) {
            throw new ServiceListChangedException();
        }
        for (int position = 0; position < ids.size(); position++) {
            categories.get(ids.get(position)).setSortOrder(position + 1);
        }
    }

    private ServiceCategory findServiceCategory(UUID studioId, UUID categoryId) {
        return repository.findByIdAndStudioId(categoryId, studioId).orElseThrow(CategoryNotFoundException::new);
    }

    private UUID getStudioIdByOwnerId(UUID ownerId) {
        return studioService.getStudioForOwner(ownerId).studioId();
    }
}
