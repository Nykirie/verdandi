package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.ServiceTemplateResponse;
import com.nykirie.verdandi.service.OfferedServiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@Tag(name = "Sample services", description = "Suggestions for a new studio")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/service-templates")
public class ServiceTemplateController {

    private final OfferedServiceService offeredServiceService;

    @Operation(summary = "List the samples for a profession")
    @GetMapping
    public ResponseEntity<List<ServiceTemplateResponse>> getTemplates(@RequestParam UUID professionId) {
        return ResponseEntity.ok(offeredServiceService.getTemplates(professionId));
    }
}
