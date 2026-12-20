package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.ProfessionResponse;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.exception.InvalidProfessionException;
import com.nykirie.verdandi.repository.ProfessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfessionService {

    private final ProfessionRepository professionRepository;

    public List<ProfessionResponse> getAllProfessionsForAdmin() {
        List<Profession> all = professionRepository.findAll();
        return all.stream().map(ProfessionResponse::from).toList();
    }

    public List<ProfessionResponse> getAllActiveProfessions() {
        List<Profession> all = professionRepository.findAllByActiveTrue();
        return all.stream().map(ProfessionResponse::from).toList();
    }

    public ProfessionResponse getActiveProfessionById(UUID id) {
        Optional<Profession> professionById = professionRepository.findByIdAndActiveTrue(id);

        Profession profession = professionById.orElseThrow(() ->
            new InvalidProfessionException("Profession with id {" + id + "} is not active"));
        return ProfessionResponse.from(profession);
    }
}
