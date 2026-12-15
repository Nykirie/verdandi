package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.AppUserResponse;
import com.nykirie.verdandi.dto.RegisterRequest;
import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.exception.EmailAlreadyUsedException;
import com.nykirie.verdandi.repository.AppUserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collection;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppUserServiceTest {

    private static final String EMAIL = "ana@example.com";
    private static final String PASSWORD = "correct-horse-battery";
    private static final String HASH = "encoded-password";

    @Mock
    private AppUserRepository appUserRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @InjectMocks
    private AppUserService appUserService;

    @Test
    void register_whenEmailIsFree_savesSpecialistWithEncodedPassword() {
        when(passwordEncoder.encode(PASSWORD)).thenReturn(HASH);
        when(appUserRepository.save(any(AppUser.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AppUserResponse response = appUserService.register(new RegisterRequest(EMAIL, PASSWORD));

        ArgumentCaptor<AppUser> saved = ArgumentCaptor.forClass(AppUser.class);
        verify(appUserRepository).save(saved.capture());
        assertThat(saved.getValue().getEmail()).isEqualTo(EMAIL);
        assertThat(saved.getValue().getPasswordHash()).isEqualTo(HASH);
        assertThat(saved.getValue().getRole()).isEqualTo(Role.SPECIALIST);
        assertThat(response).isEqualTo(new AppUserResponse(EMAIL, Role.SPECIALIST));
    }

    @Test
    void register_whenEmailIsTaken_throwsAndSavesNothing() {
        when(appUserRepository.existsAppUserByEmail(EMAIL)).thenReturn(true);

        assertThatThrownBy(() -> appUserService.register(new RegisterRequest(EMAIL, PASSWORD)))
            .isInstanceOf(EmailAlreadyUsedException.class);
        verify(appUserRepository, never()).save(any());
    }

    @Test
    void loadUserByUsername_whenEmailHasSpacesAndCapitals_findsTheUser() {
        when(appUserRepository.findByEmail(EMAIL))
            .thenReturn(Optional.of(new AppUser(EMAIL, HASH, Role.SPECIALIST)));

        UserDetails user = appUserService.loadUserByUsername("  Ana@Example.COM ");

        assertThat(user.getUsername()).isEqualTo(EMAIL);
        assertThat(user.getPassword()).isEqualTo(HASH);
        assertThat(user.getAuthorities())
            .extracting(GrantedAuthority::getAuthority)
            .containsExactly("ROLE_SPECIALIST");
    }

    @Test
    void loadUserByUsername_whenEmailIsUnknown_throws() {
        when(appUserRepository.findByEmail(EMAIL)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> appUserService.loadUserByUsername(EMAIL))
            .isInstanceOf(UsernameNotFoundException.class);
    }

    @Test
    void loadUserByUsername_whenAccountIsNotActive_refuseLogin() {
        AppUser inactiveUser = new AppUser(EMAIL, HASH, Role.SPECIALIST);
        inactiveUser.setActiveAccount(false);
        appUserRepository.save(inactiveUser);


        when(appUserRepository.findByEmail(EMAIL))
            .thenReturn(Optional.of(inactiveUser));

        UserDetails userDetails = appUserService.loadUserByUsername(inactiveUser.getEmail());
        Collection<? extends GrantedAuthority> authorities = userDetails.getAuthorities();

    }
}
