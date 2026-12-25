package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.ServiceTemplateResponse;
import com.nykirie.verdandi.security.AppUserPrincipal;
import com.nykirie.verdandi.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/service-templates")
public class ServiceTemplateController {

    private final CatalogService catalogService;

    @GetMapping
    public ResponseEntity<List<ServiceTemplateResponse>> getTemplates(
        @AuthenticationPrincipal AppUserPrincipal principal) {
        return ResponseEntity.ok(catalogService.getTemplates(principal.getId()));
    }
}
