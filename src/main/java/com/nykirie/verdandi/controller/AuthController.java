package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.dto.RegisterRequest;
import com.nykirie.verdandi.service.AppUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class AuthController {

    private final AppUserService service;

    @PostMapping("/register")
    public ResponseEntity<AppUserResponse> register(@Valid @RequestBody RegisterRequest registerRequest) {
        AppUserResponse registeredUser = service.register(registerRequest);

        return ResponseEntity.ok(registeredUser);
    }
}

