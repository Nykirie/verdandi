package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.CreateStudioRequest;
import com.nykirie.verdandi.dto.SlugRequest;
import com.nykirie.verdandi.dto.SlugResponse;
import com.nykirie.verdandi.dto.StudioResponse;
import com.nykirie.verdandi.dto.UpdateStudioContactsRequest;
import com.nykirie.verdandi.dto.UpdateThemeRequest;
import com.nykirie.verdandi.entity.Studio;
import com.nykirie.verdandi.exception.StudioLimitException;
import com.nykirie.verdandi.exception.StudioNotFoundException;
import com.nykirie.verdandi.repository.StudioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StudioService {

    private final StudioRepository repository;
    private final SlugGenerator slugGenerator;
    private final ProfessionService professionService;

    public StudioResponse getStudioForOwner(UUID ownerId) {
        Studio studio = repository.findByOwnerId(ownerId)
            .orElseThrow(StudioNotFoundException::new);
        return StudioResponse.from(studio);
    }

    public StudioResponse findStudioBySlug(String slug) {
        Studio studio = repository.findBySlug(slug)
            .orElseThrow(StudioNotFoundException::new);
        return StudioResponse.from(studio);
    }

    /** The address a studio would get now. Nothing is reserved until the studio is created. */
    @Transactional(readOnly = true)
    public SlugResponse findSlug(SlugRequest request) {
        return new SlugResponse(slugGenerator.generateSlug(request.studioName()));
    }


    @Transactional
    public StudioResponse createStudio(UUID ownerId, CreateStudioRequest request) {
        professionService.getActiveProfessionById(request.professionId());

        //Free plan versions are limited to one studio per owner
        if (repository.existsByOwnerId(ownerId)) {
            throw new StudioLimitException("Studio limit reached.");
        }
        String generatedSlug = slugGenerator.generateSlug(request.studioName());

        Studio studio = new Studio(ownerId, request.professionId(), generatedSlug, request.studioName());
        Studio saved = repository.save(studio);
        return StudioResponse.from(saved);
    }

    @Transactional
    public StudioResponse addContactsToStudio(UUID ownerId, UpdateStudioContactsRequest request) {
        Studio studio = repository.findByOwnerId(ownerId)
            .orElseThrow(StudioNotFoundException::new);

        studio.setSpecialistName(request.specialistName());
        studio.setInstagram(request.instagram());
        studio.setComesToClient(request.comesToClient());
        studio.setAddress(request.address());
        studio.setPhone(request.phone() == null ? null
            : PhoneNumbers.toE164(request.phone()).orElseThrow());

        Studio updatedStudio = repository.save(studio);
        return StudioResponse.from(updatedStudio);
    }

    @Transactional
    public StudioResponse changeStudioTheme(UUID ownerId, UpdateThemeRequest updateThemeRequest) {
        Studio studio = repository.findByOwnerId(ownerId)
            .orElseThrow(StudioNotFoundException::new);
        studio.setTheme(updateThemeRequest.theme());

        Studio updatedStudio = repository.save(studio);
        return StudioResponse.from(updatedStudio);
    }
}
