package com.nykirie.verdandi.security;

import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
import lombok.Getter;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.io.Serial;
import java.util.List;
import java.util.UUID;

/**
 * The logged-in user as kept in the HTTP session: lets controllers read the id and role
 * without a database query. Extends {@link User} to keep Spring's credential erasure and serialization.
 */
@Getter
public class AppUserPrincipal extends User {

    @Serial
    private static final long serialVersionUID = 1L;

    private final UUID id;
    private final Role role;

    public AppUserPrincipal(AppUser appUser) {
        super(appUser.getEmail(), appUser.getPasswordHash(), appUser.isActiveAccount(), true, true, true,
            List.of(new SimpleGrantedAuthority("ROLE_" + appUser.getRole().name())));
        this.id = appUser.getId();
        this.role = appUser.getRole();
    }
}
