package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.controller.LoginHelper.LoggedInUser;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.entity.ServiceTemplate;
import com.nykirie.verdandi.entity.Studio;
import com.nykirie.verdandi.repository.AppUserRepository;
import com.nykirie.verdandi.repository.ProfessionRepository;
import com.nykirie.verdandi.repository.ServiceTemplateRepository;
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

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class ServiceTemplateControllerIT extends AbstractPostgresTest {

    private static final String TEMPLATES_URL = "/api/v1/service-templates";

    @Autowired
    private WebApplicationContext context;
    @Autowired
    private AppUserRepository appUserRepository;
    @Autowired
    private StudioRepository studioRepository;
    @Autowired
    private ProfessionRepository professionRepository;
    @Autowired
    private ServiceTemplateRepository templateRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    // the seeded templates have to survive, so only what a test creates is deleted
    private final List<ServiceTemplate> templates = new ArrayList<>();
    private final List<Profession> professions = new ArrayList<>();

    private MockMvc mockMvc;
    private LoginHelper loginHelper;

    @BeforeEach
    void setUp() {
        studioRepository.deleteAll();
        appUserRepository.deleteAll();
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        loginHelper = new LoginHelper(mockMvc, appUserRepository, passwordEncoder);
    }

    @AfterEach
    void cleanUp() {
        studioRepository.deleteAll();
        appUserRepository.deleteAll();
        templateRepository.deleteAll(templates);
        professionRepository.deleteAll(professions);
    }

    @Test
    void getTemplates_returnsOnlyThoseOfTheStudiosProfessionInOrder() throws Exception {
        Profession hair = profession();
        Profession nails = profession();
        template(hair, "Hair colouring", 2);
        template(hair, "Haircut", 1);
        template(nails, "Manicure", 1);
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        studioRepository.save(new Studio(ana.id(), hair.getId(), "ana-hair", "Studio"));

        mockMvc.perform(get(TEMPLATES_URL).session(ana.session()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[0].name").value("Haircut"))
            .andExpect(jsonPath("$[0].durationMin").value(60))
            .andExpect(jsonPath("$[0].price").value(25.00))
            .andExpect(jsonPath("$[1].name").value("Hair colouring"));
    }

    @Test
    void getTemplates_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get(TEMPLATES_URL))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void getTemplates_whenUserHasNoStudio_returns404() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(get(TEMPLATES_URL).session(ana.session()))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("STUDIO_NOT_FOUND"));
    }

    private Profession profession() {
        String code = "IT_" + UUID.randomUUID().toString().replace("-", "").toUpperCase();
        Profession profession = professionRepository.save(new Profession(code, "Test profession"));
        professions.add(profession);
        return profession;
    }

    private void template(Profession profession, String name, int sortOrder) {
        templates.add(templateRepository.save(
            new ServiceTemplate(profession.getId(), name, 60, new BigDecimal("25.00"), sortOrder)));
    }
}
