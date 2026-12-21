package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.CreateStudioRequest;
import com.nykirie.verdandi.dto.StudioResponse;
import com.nykirie.verdandi.security.AppUserPrincipal;
import com.nykirie.verdandi.service.StudioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/studios")
public class StudioController {
    private final StudioService service;

    @GetMapping
    public ResponseEntity<List<StudioResponse>> getAllStudios(@AuthenticationPrincipal AppUserPrincipal principal) {
        List<StudioResponse> responses = service.getAllStudiosForOwner(principal.getId());
        return ResponseEntity.ok(responses);
    }

    @PostMapping
    public ResponseEntity<StudioResponse> createStudio(@AuthenticationPrincipal AppUserPrincipal principal,
                                                       @Valid @RequestBody CreateStudioRequest createStudioRequest) {
        StudioResponse response = service.createStudio(principal.getId(), createStudioRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
