package com.nykirie.verdandi.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nykirie.verdandi.dto.ServiceTemplateResponse;
import com.nykirie.verdandi.security.AppUserPrincipal;
import com.nykirie.verdandi.service.OfferedServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Sample services", description = "Suggestions for a new studio")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/service-templates")
public class ServiceTemplateController {

    private final OfferedServiceService offeredServiceService;

    @Operation(summary = "List the samples for my profession")
    @GetMapping
    public ResponseEntity<List<ServiceTemplateResponse>> getTemplates(
        @AuthenticationPrincipal AppUserPrincipal principal) {
        return ResponseEntity.ok(offeredServiceService.getTemplates(principal.getId()));
    }
}
