package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.repository.AppUserRepository;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Creates a user and logs in through the real login endpoint, so the session holds a real
 * {@code AppUserPrincipal} (a {@code @WithMockUser} user would not).
 */
final class LoginHelper {

    private static final String PASSWORD = "correct-horse-battery";

    private final MockMvc mockMvc;
    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    LoginHelper(MockMvc mockMvc, AppUserRepository appUserRepository, PasswordEncoder passwordEncoder) {
        this.mockMvc = mockMvc;
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    LoggedInUser logIn(String email, Role role) throws Exception {
        AppUser user = appUserRepository.save(new AppUser(email, passwordEncoder.encode(PASSWORD), role));
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login").with(csrf())
                .param("email", email).param("password", PASSWORD))
            .andExpect(status().isNoContent())
            .andReturn();
        return new LoggedInUser(user.getId(), (MockHttpSession) result.getRequest().getSession(false));
    }

    LoggedInUser logInAsSpecialist(String email) throws Exception {
        return logIn(email, Role.SPECIALIST);
    }

    record LoggedInUser(UUID id, MockHttpSession session) {
    }
}
