package com.nykirie.verdandi.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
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

@Tag(name = "Professions", description = "The professions a studio can choose")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/professions")
public class ProfessionController {

    private final ProfessionService service;

    @Operation(summary = "List the active professions")
    @GetMapping
    public ResponseEntity<List<ProfessionResponse>> getAllActiveProfessions() {
        List<ProfessionResponse> responses = service.getAllActiveProfessions();
        return ResponseEntity.ok(responses);
    }

    @Operation(summary = "Get a profession")
    @GetMapping("/{id}")
    public ResponseEntity<ProfessionResponse> getActiveProfessionById(@PathVariable UUID id) {
        ProfessionResponse responses = service.getActiveProfessionById(id);
        return ResponseEntity.ok(responses);
    }

}
