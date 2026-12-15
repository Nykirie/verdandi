package com.nykirie.verdandi.security;

import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.service.AppUserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppUserDetailsServiceTest {

    private static final String EMAIL = "ana@example.com";
    private static final String HASH = "encoded-password";

    @Mock
    private AppUserService appUserService;
    @InjectMocks
    private AppUserDetailsService detailsService;

    @Test
    void loadUserByUsername_whenUserExists_returnsPrincipalWithRoleAndHash() {
        when(appUserService.findByEmail(EMAIL))
            .thenReturn(Optional.of(new AppUser(EMAIL, HASH, Role.SPECIALIST)));

        UserDetails user = detailsService.loadUserByUsername(EMAIL);

        assertThat(user).isInstanceOf(AppUserPrincipal.class);
        assertThat(user.getUsername()).isEqualTo(EMAIL);
        assertThat(user.getPassword()).isEqualTo(HASH);
        assertThat(user.isEnabled()).isTrue();
        assertThat(((AppUserPrincipal) user).getRole()).isEqualTo(Role.SPECIALIST);
        assertThat(user.getAuthorities())
            .extracting(GrantedAuthority::getAuthority)
            .containsExactly("ROLE_SPECIALIST");
    }

    @Test
    void loadUserByUsername_whenAccountIsDeactivated_returnsDisabledUser() {
        AppUser inactive = new AppUser(EMAIL, HASH, Role.SPECIALIST);
        inactive.setActiveAccount(false);
        when(appUserService.findByEmail(EMAIL)).thenReturn(Optional.of(inactive));

        assertThat(detailsService.loadUserByUsername(EMAIL).isEnabled()).isFalse();
    }

    @Test
    void loadUserByUsername_whenEmailIsUnknown_throws() {
        when(appUserService.findByEmail(EMAIL)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> detailsService.loadUserByUsername(EMAIL))
            .isInstanceOf(UsernameNotFoundException.class);
    }
}
