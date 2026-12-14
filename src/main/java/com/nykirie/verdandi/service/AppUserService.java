package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.dto.RegisterRequest;
import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.exception.EmailAlreadyUsedException;
import com.nykirie.verdandi.repository.AppUserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppUserService implements UserDetailsService {
    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserDetails loadUserByUsername(@NonNull String email) throws UsernameNotFoundException {
        AppUser appUser = appUserRepository.findByEmail(email.strip().toLowerCase(Locale.ROOT))
            .orElseThrow(() -> new UsernameNotFoundException(email));
        return User.withUsername(appUser.getEmail())
            .password(appUser.getPasswordHash())
            .roles(appUser.getRole().name())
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
}
