package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.OfferServiceRequest;
import com.nykirie.verdandi.dto.OfferedServiceResponse;
import com.nykirie.verdandi.dto.ReorderServicesRequest;
import com.nykirie.verdandi.dto.VisibilityRequest;
import com.nykirie.verdandi.security.AppUserPrincipal;
import com.nykirie.verdandi.service.OfferedServiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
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

@Tag(name = "Services", description = "What the studio offers")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/services")
public class OfferedServiceController {

    private final OfferedServiceService offeredServiceService;

    @Operation(summary = "List the services")
    @GetMapping
    public ResponseEntity<List<OfferedServiceResponse>> getAllServices(@AuthenticationPrincipal AppUserPrincipal principal) {
        List<OfferedServiceResponse> responses = offeredServiceService.getAllServicesByOwner(principal.getId());
        return ResponseEntity.ok(responses);
    }

    @Operation(summary = "Add a service")
    @PostMapping
    public ResponseEntity<OfferedServiceResponse> addNewService(@AuthenticationPrincipal AppUserPrincipal principal,
                                                                @Valid @RequestBody OfferServiceRequest request) {
        OfferedServiceResponse response = offeredServiceService.addNewService(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @Operation(summary = "Reorder services and move them between categories")
    @PutMapping("/order")
    public ResponseEntity<Void> reorderServices(@AuthenticationPrincipal AppUserPrincipal principal,
                                                @Valid @RequestBody ReorderServicesRequest request) {
        offeredServiceService.reorderServices(principal.getId(), request);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Change a service")
    @PutMapping("/{id}")
    public ResponseEntity<OfferedServiceResponse> updateService(@AuthenticationPrincipal AppUserPrincipal principal,
                                                                @PathVariable UUID id,
                                                                @Valid @RequestBody OfferServiceRequest request) {
        return ResponseEntity.ok(offeredServiceService.updateService(principal.getId(), id, request));
    }

    @Operation(summary = "Show or hide a service")
    @PutMapping("/{id}/visibility")
    public ResponseEntity<Void> setServiceVisibility(@AuthenticationPrincipal AppUserPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody VisibilityRequest request) {
        offeredServiceService.setServiceVisibility(principal.getId(), id, request);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Remove a service")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeService(@AuthenticationPrincipal AppUserPrincipal principal,
                                              @PathVariable UUID id) {
        offeredServiceService.removeService(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
