package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.OfferServiceRequest;
import com.nykirie.verdandi.dto.OfferedServiceResponse;
import com.nykirie.verdandi.dto.ReorderServicesRequest;
import com.nykirie.verdandi.dto.VisibilityRequest;
import com.nykirie.verdandi.security.AppUserPrincipal;
import com.nykirie.verdandi.service.CatalogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/services")
public class CatalogController {

    private final CatalogService catalogService;

    @GetMapping
    public ResponseEntity<List<OfferedServiceResponse>> getAllServices(@AuthenticationPrincipal AppUserPrincipal principal) {
        List<OfferedServiceResponse> responses = catalogService.getAllServices(principal.getId());
        return ResponseEntity.ok(responses);
    }

    @PostMapping
    public ResponseEntity<OfferedServiceResponse> addNewService(@AuthenticationPrincipal AppUserPrincipal principal,
                                                                @Valid @RequestBody OfferServiceRequest request) {
        OfferedServiceResponse response = catalogService.addNewService(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/order")
    public ResponseEntity<Void> reorderServices(@AuthenticationPrincipal AppUserPrincipal principal,
                                                @Valid @RequestBody ReorderServicesRequest request) {
        catalogService.reorderServices(principal.getId(), request);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<OfferedServiceResponse> updateService(@AuthenticationPrincipal AppUserPrincipal principal,
                                                                @PathVariable UUID id,
                                                                @Valid @RequestBody OfferServiceRequest request) {
        return ResponseEntity.ok(catalogService.updateService(principal.getId(), id, request));
    }

    @PutMapping("/{id}/visibility")
    public ResponseEntity<Void> setServiceVisibility(@AuthenticationPrincipal AppUserPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody VisibilityRequest request) {
        catalogService.setServiceVisibility(principal.getId(), id, request);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeService(@AuthenticationPrincipal AppUserPrincipal principal,
                                              @PathVariable UUID id) {
        catalogService.removeService(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
