package com.nykirie.verdandi.controller.admin;

import com.nykirie.verdandi.dto.ProfessionResponse;
import com.nykirie.verdandi.service.ProfessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/admin/professions")
@PreAuthorize("hasRole('ADMIN')")
public class AdminProfessionController {

    private final ProfessionService service;

    @GetMapping
    public ResponseEntity<List<ProfessionResponse>> getAllProfessions() {
        return ResponseEntity.ok(service.getAllProfessionsForAdmin());
    }
}
