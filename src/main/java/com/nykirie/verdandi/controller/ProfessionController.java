package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.ProfessionResponse;
import com.nykirie.verdandi.service.ProfessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/professions")
public class ProfessionController {

    private final ProfessionService service;

    @GetMapping
    public ResponseEntity<List<ProfessionResponse>> getAllActiveProfessions() {
        List<ProfessionResponse> responses = service.getAllActiveProfessions();
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProfessionResponse> getActiveProfessionById(@PathVariable UUID id) {
        ProfessionResponse responses = service.getActiveProfessionById(id);
        return ResponseEntity.ok(responses);
    }

}
