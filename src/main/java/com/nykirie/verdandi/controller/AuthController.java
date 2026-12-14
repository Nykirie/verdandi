package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.dto.RegisterRequest;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.service.AppUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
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


    @GetMapping("/me")
    public ResponseEntity<AppUserResponse> me(Authentication authentication) {
        return ResponseEntity.ok(new AppUserResponse(authentication.getName(), Role.SPECIALIST));
    }

}


