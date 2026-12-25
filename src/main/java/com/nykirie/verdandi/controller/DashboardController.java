package com.nykirie.verdandi.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.security.AppUserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Dashboard", description = "The signed-in user")
@RestController
@RequestMapping("api/v1/dashboard")
public class DashboardController {

    @Operation(summary = "Get the signed-in user")
    @GetMapping
    public ResponseEntity<AppUserResponse> getDashboard(@AuthenticationPrincipal AppUserPrincipal principal) {
        return ResponseEntity.ok(new AppUserResponse(principal.getUsername(), principal.getRole()));
    }
}
