package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.dto.RegisterRequest;
import com.nykirie.verdandi.service.AppUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AppUserService service;

    @GetMapping("/csrf")
    public ResponseEntity<?> csrf() {
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/register")
    public ResponseEntity<AppUserResponse> register(@Valid @RequestBody RegisterRequest registerRequest) {
        AppUserResponse registeredUser = service.register(registerRequest);

        return ResponseEntity.status(HttpStatus.CREATED).body(registeredUser);
    }

}


