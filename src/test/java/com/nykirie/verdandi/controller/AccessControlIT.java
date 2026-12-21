package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Import({AccessControlIT.AdminOnlyTestController.class, AccessControlIT.AdminPathTestController.class})
class AccessControlIT extends AbstractPostgresTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    @WithMockUser(roles = "SPECIALIST")
    void adminOnlyMethod_whenUserIsSpecialist_returns403() throws Exception {
        mockMvc.perform(get("/test/admin-only"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminOnlyMethod_whenUserIsAdmin_returns200() throws Exception {
        mockMvc.perform(get("/test/admin-only"))
            .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "SPECIALIST")
    void adminPath_whenControllerHasNoAnnotationAndUserIsSpecialist_returns403() throws Exception {
        mockMvc.perform(get("/api/v1/admin/test-without-annotation"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminPath_whenUserIsAdmin_returns200() throws Exception {
        mockMvc.perform(get("/api/v1/admin/test-without-annotation"))
            .andExpect(status().isOk());
    }

    @Test
    void adminPath_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/admin/test-without-annotation"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @RestController
    static class AdminPathTestController {

        @GetMapping("/api/v1/admin/test-without-annotation")
        ResponseEntity<Void> withoutAnnotation() {
            return ResponseEntity.ok().build();
        }
    }

    @RestController
    static class AdminOnlyTestController {

        @GetMapping("/test/admin-only")
        @PreAuthorize("hasRole('ADMIN')")
        ResponseEntity<Void> adminOnly() {
            return ResponseEntity.ok().build();
        }
    }
}
