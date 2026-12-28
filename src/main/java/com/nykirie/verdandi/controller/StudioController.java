package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.CreateStudioRequest;
import com.nykirie.verdandi.dto.SlugRequest;
import com.nykirie.verdandi.dto.SlugResponse;
import com.nykirie.verdandi.dto.StudioResponse;
import com.nykirie.verdandi.dto.UpdateStudioContactsRequest;
import com.nykirie.verdandi.dto.UpdateThemeRequest;
import com.nykirie.verdandi.security.AppUserPrincipal;
import com.nykirie.verdandi.service.OnboardingService;
import com.nykirie.verdandi.service.StudioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Studio", description = "The signed-in user's studio")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/studios")
public class StudioController {
    private final StudioService service;
    private final OnboardingService onboardingService;

    @Operation(summary = "Get a studio")
    @GetMapping
    public ResponseEntity<StudioResponse> getStudio(@AuthenticationPrincipal AppUserPrincipal principal) {
        StudioResponse responses = service.getStudioForOwner(principal.getId());
        return ResponseEntity.ok(responses);
    }

    @Operation(summary = "See the address a name would get")
    @GetMapping("/slug")
    public ResponseEntity<SlugResponse> findSlug(@Valid SlugRequest slugRequest) {
        return ResponseEntity.ok(service.findSlug(slugRequest));
    }

    @Operation(summary = "Create a studio")
    @PostMapping
    public ResponseEntity<StudioResponse> createStudio(@AuthenticationPrincipal AppUserPrincipal principal,
                                                       @Valid @RequestBody CreateStudioRequest createStudioRequest) {
        StudioResponse response = onboardingService.onboardStudio(principal.getId(), createStudioRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @Operation(summary = "Add contacts to a studio")
    @PutMapping("/contacts")
    public ResponseEntity<StudioResponse> addContactsToStudio(@AuthenticationPrincipal AppUserPrincipal principal,
                                                              @Valid @RequestBody UpdateStudioContactsRequest updateStudioContactsRequest) {
        StudioResponse studioResponse = service.addContactsToStudio(principal.getId(), updateStudioContactsRequest);
        return ResponseEntity.ok(studioResponse);
    }

    @Operation(summary = "Pick a theme for a studio")
    @PutMapping("/theme")
    public ResponseEntity<StudioResponse> changeStudioTheme(@AuthenticationPrincipal AppUserPrincipal principal,
                                                            @Valid @RequestBody UpdateThemeRequest updateThemeRequest) {
        StudioResponse studioResponse = service.changeStudioTheme(principal.getId(), updateThemeRequest);
        return ResponseEntity.ok(studioResponse);
    }

}
