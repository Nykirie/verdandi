package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.security.AppUserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("api/v1")
public class DashboardController {

    @GetMapping("/dashboard")
    public ResponseEntity<AppUserResponse> getDashboard(@AuthenticationPrincipal AppUserPrincipal principal) {
        return ResponseEntity.ok(new AppUserResponse(principal.getUsername(), principal.getRole()));
    }
}
