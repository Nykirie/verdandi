package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.dto.RegisterRequest;
import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.exception.EmailAlreadyUsedException;
import com.nykirie.verdandi.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppUserService {
    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public Optional<AppUser> findByEmail(String email) {
        return appUserRepository.findByEmail(email.strip().toLowerCase(Locale.ROOT));
    }

    @Transactional
    public AppUserResponse register(RegisterRequest registerRequest) {
        if (appUserRepository.existsAppUserByEmail(registerRequest.email())) {
            throw new EmailAlreadyUsedException("Email already in use");
        }

        AppUser appUser = new AppUser(registerRequest.email(),
            passwordEncoder.encode(registerRequest.password()),
            Role.SPECIALIST);

        AppUser saved = appUserRepository.save(appUser);

        log.info("Successfully registered user {}", saved.getId());
        return AppUserResponse.from(saved);
    }
}
