package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.OfferServiceRequest;
import com.nykirie.verdandi.dto.OfferedServiceResponse;
import com.nykirie.verdandi.dto.ReorderServicesRequest;
import com.nykirie.verdandi.dto.ServiceTemplateResponse;
import com.nykirie.verdandi.dto.VisibilityRequest;
import com.nykirie.verdandi.entity.OfferedService;
import com.nykirie.verdandi.entity.ServiceCategory;
import com.nykirie.verdandi.exception.CategoryNotFoundException;
import com.nykirie.verdandi.exception.OfferedServiceNotFoundException;
import com.nykirie.verdandi.exception.ServiceListChangedException;
import com.nykirie.verdandi.repository.OfferedServiceRepository;
import com.nykirie.verdandi.repository.ServiceCategoryRepository;
import com.nykirie.verdandi.repository.ServiceTemplateRepository;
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
public class OfferedServiceService {
    private final StudioService studioService;
    private final OfferedServiceRepository repository;
    private final ServiceTemplateRepository templateRepository;
    private final ServiceCategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<OfferedServiceResponse> getAllServicesByOwner(UUID ownerId) {
        return repository.findAllByStudioIdOrderBySortOrder(getStudioIdByOwnerId(ownerId)).stream()
            .map(OfferedServiceResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<OfferedServiceResponse> getAllServicesForStudio(UUID studioId) {
        return repository.findAllByStudioIdOrderBySortOrder(studioId).stream()
            .filter(OfferedService::isActive)
            .map(OfferedServiceResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceTemplateResponse> getTemplates(UUID professionId) {
        return templateRepository.findAllByProfessionIdOrderBySortOrder(professionId).stream()
            .map(ServiceTemplateResponse::from)
            .toList();
    }

    @Transactional
    public OfferedServiceResponse addNewService(UUID ownerId, OfferServiceRequest request) {
        UUID studioId = getStudioIdByOwnerId(ownerId);
        OfferedService service = new OfferedService(studioId, request.name().strip(), request.durationMin(),
            request.bufferMin(), request.price(), repository.findMaxSortOrder(studioId) + 1);
        service.setCategoryId(getCategoryId(studioId, request.categoryId()));
        service.setDescription(blankToNull(request.description()));
        return OfferedServiceResponse.from(repository.save(service));
    }

    @Transactional
    public OfferedServiceResponse updateService(UUID ownerId, UUID serviceId, OfferServiceRequest request) {
        OfferedService service = repository.findByIdAndStudioId(serviceId, getStudioIdByOwnerId(ownerId))
            .orElseThrow(OfferedServiceNotFoundException::new);

        service.setName(request.name().strip());
        service.setCategoryId(getCategoryId(service.getStudioId(), request.categoryId()));
        service.setDescription(blankToNull(request.description()));
        service.setDurationMin(request.durationMin());
        service.setBufferMin(request.bufferMin());
        service.setPrice(request.price());

        return OfferedServiceResponse.from(service);
    }

    @Transactional
    public void setServiceVisibility(UUID ownerId, UUID serviceId, VisibilityRequest request) {
        repository.findByIdAndStudioId(serviceId, getStudioIdByOwnerId(ownerId))
            .orElseThrow(OfferedServiceNotFoundException::new)
            .setActive(request.isActive());
    }

    @Transactional
    public void removeService(UUID ownerId, UUID serviceId) {
        OfferedService service = repository.findByIdAndStudioId(serviceId, getStudioIdByOwnerId(ownerId))
            .orElseThrow(OfferedServiceNotFoundException::new);
        repository.delete(service);
    }

    @Transactional
    public void reorderServices(UUID ownerId, ReorderServicesRequest request) {
        UUID studioId = getStudioIdByOwnerId(ownerId);
        Map<UUID, OfferedService> services = repository.findAllByStudioIdOrderBySortOrder(studioId).stream()
            .collect(Collectors.toMap(OfferedService::getId, Function.identity()));
        List<UUID> ids = request.services().stream().map(ReorderServicesRequest.Position::serviceId).toList();
        if (!services.keySet().containsAll(ids)) {
            throw new OfferedServiceNotFoundException();
        }
        // a partial or repeated list would leave two services in the same place
        if (ids.size() != services.size() || Set.copyOf(ids).size() != ids.size()) {
            throw new ServiceListChangedException();
        }
        Set<UUID> categoryIds = categoryRepository.findAllByStudioIdOrderBySortOrder(studioId).stream()
            .map(ServiceCategory::getId)
            .collect(Collectors.toSet());
        int sortOrder = 0;
        for (ReorderServicesRequest.Position position : request.services()) {
            if (position.categoryId() != null && !categoryIds.contains(position.categoryId())) {
                throw new CategoryNotFoundException();
            }
            OfferedService service = services.get(position.serviceId());
            service.setCategoryId(position.categoryId());
            service.setSortOrder(++sortOrder);
        }
    }

    /** Returns the id if the category is this studio's; {@code null} stays {@code null}. */
    private UUID getCategoryId(UUID studioId, UUID categoryId) {
        if (categoryId != null && categoryRepository.findByIdAndStudioId(categoryId, studioId).isEmpty()) {
            throw new CategoryNotFoundException();
        }
        return categoryId;
    }

    /** A blank optional text is the same as none. */
    private String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    private UUID getStudioIdByOwnerId(UUID ownerId) {
        return studioService.getStudioForOwner(ownerId).studioId();
    }
}
