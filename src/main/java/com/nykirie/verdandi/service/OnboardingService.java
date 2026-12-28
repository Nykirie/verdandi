package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.CreateStudioRequest;
import com.nykirie.verdandi.dto.OfferServiceRequest;
import com.nykirie.verdandi.dto.ServiceCategoryRequest;
import com.nykirie.verdandi.dto.ServiceCategoryResponse;
import com.nykirie.verdandi.dto.StudioResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OnboardingService {
    private static final Map<String, String> CATEGORY_NAMES = Map.of(
        "NAILS", "Nails", "HAIR", "Hair", "BARBER", "Barber",
        "BEAUTY", "Beauty", "MASSAGE", "Massage", "FITNESS", "Training");

    private final StudioService studioService;
    private final OfferedServiceService offeredServiceService;
    private final CategoryService categoryService;
    private final ProfessionService professionService;

    @Transactional
    public StudioResponse onboardStudio(UUID ownerId, CreateStudioRequest request) {
        StudioResponse studio = studioService.createStudio(ownerId, request);

        if (!request.services().isEmpty()) {
            String professionCode = professionService.getActiveProfessionById(request.professionId()).code();
            String categoryName = CATEGORY_NAMES.getOrDefault(professionCode, "Services");
            ServiceCategoryResponse category =
                categoryService.addCategory(ownerId, new ServiceCategoryRequest(categoryName));

            for (OfferServiceRequest s : request.services()) {
                offeredServiceService.addNewService(ownerId, new OfferServiceRequest(
                    s.name(), s.description(), category.id(), s.durationMin(), s.bufferMin(), s.price()));
            }
        }
        if (request.contacts() != null) {
            studio = studioService.addContactsToStudio(ownerId, request.contacts());
        }
        return studio;
    }

}
