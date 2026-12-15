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
import org.springframework.security.crypto.password.PasswordEncoder;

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
    void findByEmail_whenEmailHasSpacesAndCapitals_searchesByNormalizedEmail() {
        AppUser user = new AppUser(EMAIL, HASH, Role.SPECIALIST);
        when(appUserRepository.findByEmail(EMAIL)).thenReturn(Optional.of(user));

        Optional<AppUser> found = appUserService.findByEmail("  Ana@Example.COM ");

        assertThat(found).containsSame(user);
    }

    @Test
    void findByEmail_whenEmailIsUnknown_returnsEmpty() {
        when(appUserRepository.findByEmail(EMAIL)).thenReturn(Optional.empty());

        assertThat(appUserService.findByEmail(EMAIL)).isEmpty();
    }
}
