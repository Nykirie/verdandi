package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.dto.RegisterRequest;
import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.exception.EmailAlreadyUsedException;
import com.nykirie.verdandi.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NullMarked;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppUserService implements UserDetailsService {
    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @NullMarked
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        AppUser appUser = appUserRepository.findByEmail(email.strip().toLowerCase(Locale.ROOT))
            .orElseThrow(() -> new UsernameNotFoundException(email));
        return User.withUsername(appUser.getEmail())
            .password(appUser.getPasswordHash())
            .roles(appUser.getRole().name()).disabled(!appUser.isActiveAccount())
            .build();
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

    public AppUserResponse getCurrentLogin(Authentication authentication) {
        AppUser authenticatedUser = appUserRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new UsernameNotFoundException(authentication.getName()));

        return AppUserResponse.from(authenticatedUser);
    }
}
