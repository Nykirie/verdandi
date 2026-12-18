package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.repository.AppUserRepository;
import com.nykirie.verdandi.security.AppUserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class AuthControllerIT extends AbstractPostgresTest {

    private static final String PASSWORD = "correct-horse-battery";

    @Autowired
    private WebApplicationContext context;
    @Autowired
    private AppUserRepository appUserRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        appUserRepository.deleteAll();
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void registersNewUser() throws Exception {
        register("ana@example.com", PASSWORD).andExpect(status().isCreated());
    }

    @Test
    void rejectsUsedEmailRegardlessOfCase() throws Exception {
        register("ana@example.com", PASSWORD);

        register("Ana@Example.com", PASSWORD)
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_USED"));
    }

    @Test
    void rejectsShortPassword() throws Exception {
        register("ana@example.com", "short")
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("password"));
    }

    @Test
    void rejectsPasswordOver72Bytes() throws Exception {
        // 37 Cyrillic letters are within 72 characters but take 74 bytes
        register("ana@example.com", "я".repeat(37))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("password"));
    }

    @Test
    void rejectsMalformedJson() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register").with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content("{"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void answersUnsupportedMethodAndContentType() throws Exception {
        mockMvc.perform(get("/api/v1/auth/register"))
            .andExpect(status().isMethodNotAllowed());
        mockMvc.perform(post("/api/v1/auth/register").with(csrf())
                .contentType(MediaType.TEXT_PLAIN).content("x"))
            .andExpect(status().isUnsupportedMediaType());
    }

    @Test
    void logsInWithCorrectPassword() throws Exception {
        register("ana@example.com", PASSWORD);

        logIn("Ana@example.com", PASSWORD).andExpect(status().isNoContent());
    }

    @Test
    void rejectsWrongPasswordAndUnknownEmailAlike() throws Exception {
        register("ana@example.com", PASSWORD);

        for (ResultActions result : new ResultActions[]{
            logIn("ana@example.com", "wrong-password"), logIn("nobody@example.com", PASSWORD)}) {
            result.andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("BAD_CREDENTIALS"))
                .andExpect(jsonPath("$.message").value("Wrong email or password."));
        }
    }

    @Test
    void login_whenAccountIsDeactivated_returns401() throws Exception {
        AppUser user = new AppUser("off@example.com", passwordEncoder.encode(PASSWORD), Role.SPECIALIST);
        user.setActiveAccount(false);
        AppUser saved = appUserRepository.save(user);

        assertThat(saved.isActiveAccount()).isFalse();
        logIn("off@example.com", PASSWORD)
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("BAD_CREDENTIALS"));
    }

    @Test
    void login_keepsUserIdInSessionPrincipal() throws Exception {
        register("ana@example.com", PASSWORD);

        MockHttpSession session = loggedInSession("ana@example.com");

        SecurityContext securityContext = (SecurityContext) session.getAttribute("SPRING_SECURITY_CONTEXT");
        AppUserPrincipal principal = (AppUserPrincipal) securityContext.getAuthentication().getPrincipal();
        UUID savedId = appUserRepository.findByEmail("ana@example.com").orElseThrow().getId();
        assertThat(principal.getId()).isEqualTo(savedId);
    }

    @Test
    void protectedEndpoint_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/dashboard"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void dashboard_whenLoggedInAsSpecialist_returnsEmailAndRole() throws Exception {
        register("ana@example.com", PASSWORD);
        MockHttpSession session = loggedInSession("ana@example.com");

        mockMvc.perform(get("/api/v1/dashboard").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("ana@example.com"))
            .andExpect(jsonPath("$.role").value("SPECIALIST"));
    }

    @Test
    void dashboard_whenLoggedInAsAdmin_returnsAdminRole() throws Exception {
        appUserRepository.save(new AppUser("admin@example.com", passwordEncoder.encode(PASSWORD), Role.ADMIN));
        MockHttpSession session = loggedInSession("admin@example.com");

        mockMvc.perform(get("/api/v1/dashboard").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("admin@example.com"))
            .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    @Test
    void logout_returns204() throws Exception {
        mockMvc.perform(post("/api/v1/auth/logout").with(csrf()))
            .andExpect(status().isNoContent());
    }

    @Test
    void post_whenCsrfTokenIsMissing_returns403() throws Exception {
        mockMvc.perform(post("/api/v1/auth/logout"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    private ResultActions register(String email, String password) throws Exception {
        String body = "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password);
        return mockMvc.perform(post("/api/v1/auth/register").with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private MockHttpSession loggedInSession(String email) throws Exception {
        MvcResult result = logIn(email, PASSWORD).andExpect(status().isNoContent()).andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private ResultActions logIn(String email, String password) throws Exception {
        return mockMvc.perform(post("/api/v1/auth/login").with(csrf())
            .param("email", email).param("password", password));
    }
}
