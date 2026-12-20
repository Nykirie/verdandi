package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.repository.AppUserRepository;
import com.nykirie.verdandi.repository.ProfessionRepository;
import com.nykirie.verdandi.repository.StudioRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.UUID;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class ProfessionControllerIT extends AbstractPostgresTest {

    private static final String ACTIVE_URL = "/api/v1/professions";

    @Autowired
    private WebApplicationContext context;
    @Autowired
    private AppUserRepository appUserRepository;
    @Autowired
    private StudioRepository studioRepository;
    @Autowired
    private ProfessionRepository professionRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    private MockMvc mockMvc;
    private LoginHelper loginHelper;
    private Profession active;
    private Profession hidden;

    @BeforeEach
    void setUp() {
        cleanUp();
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        loginHelper = new LoginHelper(mockMvc, appUserRepository, passwordEncoder);
        String prefix = "IT_" + UUID.randomUUID().toString().replace("-", "").toUpperCase();
        active = professionRepository.save(new Profession(prefix + "_ACTIVE", "Visible profession"));
        hidden = new Profession(prefix + "_HIDDEN", "Hidden profession");
        hidden.setActive(false);
        hidden = professionRepository.save(hidden);
    }

    @AfterEach
    void cleanUp() {
        studioRepository.deleteAll();
        appUserRepository.deleteAll();
        if (active != null) {
            professionRepository.delete(active);
        }
        if (hidden != null) {
            professionRepository.delete(hidden);
        }
    }

    @Test
    void getActiveProfessions_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get(ACTIVE_URL)).andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void getActiveProfessions_returnsVisibleProfessionsWithTheirNames() throws Exception {
        LoginHelper.LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(get(ACTIVE_URL).session(ana.session())).andExpect(status().isOk())
            .andExpect(jsonPath("$[*].name", hasItem("Visible profession")))
            .andExpect(jsonPath("$[*].name", not(hasItem("Hidden profession"))));
    }

    @Test
    void getActiveProfessionById_whenProfessionIsActive_returnsIt() throws Exception {
        LoginHelper.LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(get(ACTIVE_URL + "/" + active.getId()).session(ana.session())).andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Visible profession"));
    }

    @Test
    void getActiveProfessionById_whenProfessionIsHidden_returns400() throws Exception {
        LoginHelper.LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(get(ACTIVE_URL + "/" + hidden.getId()).session(ana.session()))
            .andExpect(status().isBadRequest());
    }

}
