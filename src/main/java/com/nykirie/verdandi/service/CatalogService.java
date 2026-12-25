package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.OfferServiceRequest;
import com.nykirie.verdandi.dto.OfferedServiceResponse;
import com.nykirie.verdandi.dto.ReorderServicesRequest;
import com.nykirie.verdandi.dto.ServiceTemplateResponse;
import com.nykirie.verdandi.entity.OfferedService;
import com.nykirie.verdandi.exception.OfferedServiceNotFoundException;
import com.nykirie.verdandi.exception.ServiceListChangedException;
import com.nykirie.verdandi.repository.CatalogRepository;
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
public class CatalogService {
    private final StudioService studioService;
    private final CatalogRepository repository;
    private final ServiceTemplateRepository templateRepository;

    @Transactional(readOnly = true)
    public List<OfferedServiceResponse> getAllServices(UUID ownerId) {
        return repository.findAllByStudioIdOrderBySortOrder(getStudioIdByOwnerId(ownerId)).stream()
            .map(OfferedServiceResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceTemplateResponse> getTemplates(UUID ownerId) {
        UUID professionId = studioService.getStudioForOwner(ownerId).professionId();
        return templateRepository.findAllByProfessionIdOrderBySortOrder(professionId).stream()
            .map(ServiceTemplateResponse::from)
            .toList();
    }

    @Transactional
    public OfferedServiceResponse addNewService(UUID ownerId, OfferServiceRequest request) {
        UUID studioId = getStudioIdByOwnerId(ownerId);
        OfferedService service = new OfferedService(studioId, request.name().strip(), request.durationMin(),
            request.bufferMin(), request.price(), repository.findMaxSortOrder(studioId) + 1);
        service.setCategory(blankToNull(request.category()));
        service.setDescription(blankToNull(request.description()));
        return OfferedServiceResponse.from(repository.save(service));
    }

    @Transactional
    public OfferedServiceResponse updateService(UUID ownerId, UUID serviceId, OfferServiceRequest request) {
        OfferedService service = repository.findByIdAndStudioId(serviceId, getStudioIdByOwnerId(ownerId))
            .orElseThrow(OfferedServiceNotFoundException::new);
        service.setName(request.name().strip());
        service.setCategory(blankToNull(request.category()));
        service.setDescription(blankToNull(request.description()));
        service.setDurationMin(request.durationMin());
        service.setBufferMin(request.bufferMin());
        service.setPrice(request.price());
        return OfferedServiceResponse.from(service);
    }

    @Transactional
    public void removeService(UUID ownerId, UUID serviceId) {
        OfferedService service = repository.findByIdAndStudioId(serviceId, getStudioIdByOwnerId(ownerId))
            .orElseThrow(OfferedServiceNotFoundException::new);
        repository.delete(service);
    }

    @Transactional
    public void reorderServices(UUID ownerId, ReorderServicesRequest request) {
        Map<UUID, OfferedService> services = repository
            .findAllByStudioIdOrderBySortOrder(getStudioIdByOwnerId(ownerId)).stream()
            .collect(Collectors.toMap(OfferedService::getId, Function.identity()));
        List<UUID> ids = request.serviceIds();
        if (!services.keySet().containsAll(ids)) {
            throw new OfferedServiceNotFoundException();
        }
        // a partial or repeated list would leave two services in the same place
        if (ids.size() != services.size() || Set.copyOf(ids).size() != ids.size()) {
            throw new ServiceListChangedException();
        }
        for (int position = 0; position < ids.size(); position++) {
            services.get(ids.get(position)).setSortOrder(position + 1);
        }
    }

    /** A blank optional text is the same as none. */
    private String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    private UUID getStudioIdByOwnerId(UUID ownerId) {
        return studioService.getStudioForOwner(ownerId).studioId();
    }
}
