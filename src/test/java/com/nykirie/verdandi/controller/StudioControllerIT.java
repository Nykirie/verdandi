package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.controller.LoginHelper.LoggedInUser;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.repository.AppUserRepository;
import com.nykirie.verdandi.repository.ProfessionRepository;
import com.nykirie.verdandi.repository.StudioRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class StudioControllerIT extends AbstractPostgresTest {

    private static final String STUDIOS_URL = "/api/v1/studios";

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
    private Profession profession;

    @BeforeEach
    void setUp() {
        cleanUp();
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        loginHelper = new LoginHelper(mockMvc, appUserRepository, passwordEncoder);
        String code = "IT_" + UUID.randomUUID().toString().replace("-", "").toUpperCase();
        profession = professionRepository.save(new Profession(code, "Nails technician"));
    }

    @AfterEach
    void cleanUp() {
        studioRepository.deleteAll();
        appUserRepository.deleteAll();
        if (profession != null) {
            professionRepository.delete(profession);
        }
    }

    @Test
    void createStudio_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(post(STUDIOS_URL).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(body("Мария Ногти", profession.getId())))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void createStudio_whenCsrfTokenIsMissing_returns403() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(post(STUDIOS_URL).session(ana.session())
                .contentType(MediaType.APPLICATION_JSON).content(body("Мария Ногти", profession.getId())))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void createStudio_returns201WithTheSlugAndTheNameInTheRightFields() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        createStudio(ana, "Мария Ногти", profession.getId())
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name").value("Мария Ногти"))
            .andExpect(jsonPath("$.slug").value("maria-nogti"))
            .andExpect(jsonPath("$.professionId").value(profession.getId().toString()))
            .andExpect(jsonPath("$.ownerId").value(ana.id().toString()));
    }

    @Test
    void createStudio_whenNameIsBlank_returns400WithAFieldError() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        createStudio(ana, " ", profession.getId())
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("studioName"));
    }

    @Test
    void createStudio_whenProfessionIsMissing_returns400WithAFieldError() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(post(STUDIOS_URL).session(ana.session()).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content("{\"studioName\":\"Мария Ногти\",\"personalName\":false}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("professionId"));
    }

    @Test
    void createStudio_whenProfessionDoesNotExist_returns400() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        createStudio(ana, "Мария Ногти", UUID.randomUUID())
            .andExpect(status().isBadRequest());
    }

    @Test
    void createStudio_whenProfessionIsHidden_returns400() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        profession.setActive(false);
        profession = professionRepository.save(profession);

        createStudio(ana, "Мария Ногти", profession.getId())
            .andExpect(status().isBadRequest());
    }

    @Test
    void createStudio_whenOwnerAlreadyHasAStudio_returns409() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        createStudio(ana, "Мария Коса", profession.getId())
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("STUDIO_LIMIT_REACHED"));
    }

    @Test
    void createStudio_whenSlugIsReserved_returns409() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        createStudio(ana, "Admin", profession.getId())
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("SLUG_RESERVED"));
    }

    @Test
    void createStudio_whenAnotherStudioHasTheSameName_addsANumberToTheSlug() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        LoggedInUser bobi = loginHelper.logInAsSpecialist("bobi@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        createStudio(bobi, "Мария Ногти", profession.getId())
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.slug").value("maria-nogti-2"));
    }

    @Test
    void createStudio_whenNameIsPersonal_addsTheProfessionCodeToTheSlug() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        Profession nails = professionRepository.findByCode("NAILS").orElseThrow();

        createPersonalStudio(ana, "Мария Иванова", nails.getId())
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name").value("Мария Иванова"))
            .andExpect(jsonPath("$.slug").value("maria-ivanova-nails"));
    }

    @Test
    void createStudio_whenNameIsPersonalAndProfessionIsOther_addsNothingToTheSlug() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        Profession other = professionRepository.findByCode("OTHER").orElseThrow();

        createPersonalStudio(ana, "Мария Иванова", other.getId())
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.slug").value("maria-ivanova"));
    }

    @Test
    void getAllStudios_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get(STUDIOS_URL))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void getAllStudios_whenOwnerHasNoStudio_returnsAnEmptyList() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void getAllStudios_returnsOnlyTheStudiosOfTheLoggedInUser() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        LoggedInUser bobi = loginHelper.logInAsSpecialist("bobi@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].slug").value("maria-nogti"));
        mockMvc.perform(get(STUDIOS_URL).session(bobi.session()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$").isEmpty());
    }

    private ResultActions createPersonalStudio(LoggedInUser user, String name, UUID professionId) throws Exception {
        return mockMvc.perform(post(STUDIOS_URL).session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(body(name, professionId, true)));
    }

    private ResultActions createStudio(LoggedInUser user, String name, UUID professionId) throws Exception {
        return mockMvc.perform(post(STUDIOS_URL).session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(body(name, professionId)));
    }

    private static String body(String name, UUID professionId, boolean personalName) {
        return "{\"studioName\":\"%s\",\"professionId\":\"%s\",\"personalName\":%s}"
            .formatted(name, professionId, personalName);
    }

    private static String body(String name, UUID professionId) {
        return body(name, professionId, false);
    }
}
