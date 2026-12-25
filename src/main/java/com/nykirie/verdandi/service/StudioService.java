package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.CreateStudioRequest;
import com.nykirie.verdandi.dto.ProfessionResponse;
import com.nykirie.verdandi.dto.StudioResponse;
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

    @Transactional
    public StudioResponse createStudio(UUID ownerId, CreateStudioRequest request) {
        ProfessionResponse professionResponse = professionService.getActiveProfessionById(request.professionId());

        //Free plan versions are limited to one studio per owner
        if (repository.existsByOwnerId(ownerId)) {
            throw new StudioLimitException("Studio limit reached.");
        }
        String generatedSlug = request.personalName()
            ? slugGenerator.generatePersonalSlug(request.studioName(), professionResponse.code())
            : slugGenerator.generateSlug(request.studioName());

        Studio saved = repository.save(new Studio(ownerId, professionResponse.professionId(), generatedSlug, request.studioName()));

        return StudioResponse.from(saved);
    }
}
