package com.nykirie.verdandi.controller.admin;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nykirie.verdandi.dto.ProfessionResponse;
import com.nykirie.verdandi.service.ProfessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Admin: professions", description = "For administrators only")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/admin/professions")
@PreAuthorize("hasRole('ADMIN')")
public class AdminProfessionController {

    private final ProfessionService service;

    @Operation(summary = "List all professions")
    @GetMapping
    public ResponseEntity<List<ProfessionResponse>> getAllProfessions() {
        return ResponseEntity.ok(service.getAllProfessionsForAdmin());
    }
}
