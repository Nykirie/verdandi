package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.service.AppUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("api/v1")
@RequiredArgsConstructor
public class MeController {

    private final AppUserService service;

    @GetMapping("/me")
    public ResponseEntity<AppUserResponse> me(Authentication authentication) {
        AppUserResponse currentLogin = service.getCurrentLogin(authentication);
        return ResponseEntity.ok(currentLogin);
    }

}
