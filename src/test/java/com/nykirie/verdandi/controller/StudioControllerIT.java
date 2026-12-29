package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.controller.LoginHelper.LoggedInUser;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.repository.AppUserRepository;
import com.nykirie.verdandi.repository.OfferedServiceRepository;
import com.nykirie.verdandi.repository.ProfessionRepository;
import com.nykirie.verdandi.repository.ServiceCategoryRepository;
import com.nykirie.verdandi.repository.StudioRepository;
import com.nykirie.verdandi.service.OfferedServiceService;
import com.nykirie.verdandi.service.SlugGenerator;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doThrow;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class StudioControllerIT extends AbstractPostgresTest {

    private static final String STUDIOS_URL = "/api/v1/studios";
    private static final String SLUG_URL = "/api/v1/studios/slug";
    private static final String CONTACTS_URL = STUDIOS_URL + "/contacts";
    private static final String THEME_URL = STUDIOS_URL + "/theme";
    private static final String CONTACTS = """
        {"specialistName":"Мария Петрова","phone":"0888 123 456","address":"ул. Шипка 1, София",
         "comesToClient":true,"instagram":"maria.nails"}
        """;
    private static final String OWN_CONTACTS =
        "{\"specialistName\":\"Ани\",\"phone\":\"0877 000 000\",\"comesToClient\":false}";
    private static final String SERVICES = """
        [{"name":"Маникюр","durationMin":60,"bufferMin":0,"price":30},
         {"name":"Педикюр","durationMin":90,"bufferMin":10,"price":45}]
        """;
    private static final String SERVICES_URL = "/api/v1/services";
    private static final String CATEGORIES_URL = "/api/v1/service-categories";

    @MockitoSpyBean
    private OfferedServiceService offeredServiceService;
    @MockitoSpyBean
    private SlugGenerator slugGenerator;
    @Autowired
    private OfferedServiceRepository offeredServiceRepository;
    @Autowired
    private ServiceCategoryRepository categoryRepository;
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
        offeredServiceRepository.deleteAll();
        categoryRepository.deleteAll();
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
            .andExpect(jsonPath("$.studioName").value("Мария Ногти"))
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
                .contentType(MediaType.APPLICATION_JSON).content("{\"studioName\":\"Мария Ногти\",\"contacts\":%s}"
                    .formatted(OWN_CONTACTS)))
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
    void createStudio_whenTwoRequestsArriveTogether_createsOnlyOneStudio() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        // Holds both requests after the "already has a studio?" check, so neither sees the other's studio.
        CyclicBarrier bothPassedTheCheck = new CyclicBarrier(2);
        doAnswer(invocation -> {
            bothPassedTheCheck.await(10, TimeUnit.SECONDS);
            return invocation.callRealMethod();
        }).when(slugGenerator).generateSlug(any());

        List<Callable<Integer>> requests = List.of(
            () -> createStudio(ana, "Мария Ногти", profession.getId()).andReturn().getResponse().getStatus(),
            () -> createStudio(ana, "Мария Коса", profession.getId()).andReturn().getResponse().getStatus());

        try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
            List<Integer> statuses = executor.invokeAll(requests).stream()
                .map(Future::resultNow)
                .toList();

            assertThat(statuses).containsExactlyInAnyOrder(201, 409);
        }
        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isOk());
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
    void findSlug_returnsTheAddressTheNameWouldGet() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        LoggedInUser bobi = loginHelper.logInAsSpecialist("bobi@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        findSlug(bobi, "Мария Ногти")
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.slug").value("maria-nogti-2"));
    }

    @Test
    void findSlug_savesNothing() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        findSlug(ana, "Мария Ногти").andExpect(status().isOk());

        mockMvc.perform(get(STUDIOS_URL).session(ana.session())).andExpect(status().isNotFound());
    }

    @Test
    void findSlug_whenTheNameIsReserved_returns409() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        findSlug(ana, "Admin")
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("SLUG_RESERVED"));
    }

    @Test
    void findSlug_whenTheNameIsBlank_returns400WithAFieldError() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        findSlug(ana, "  ")
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("studioName"));
    }

    @Test
    void findSlug_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get(SLUG_URL).param("studioName", "Maria"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void getStudio_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get(STUDIOS_URL))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void getStudio_whenOwnerHasNoStudio_returns404() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("STUDIO_NOT_FOUND"));
    }

    @Test
    void getStudio_returnsOnlyTheStudioOfTheLoggedInUser() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        LoggedInUser bobi = loginHelper.logInAsSpecialist("bobi@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.slug").value("maria-nogti"));
        mockMvc.perform(get(STUDIOS_URL).session(bobi.session()))
            .andExpect(status().isNotFound());
    }

    @Test
    void createStudio_savesTheSpecialistNameAndPhoneFromTheContacts() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        createStudio(ana, "Мария Ногти", profession.getId())
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.specialistName").value("Ани"))
            .andExpect(jsonPath("$.phone").value("+359877000000"));
    }

    @Test
    void createStudio_withoutContacts_returns400AndSavesNothing() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        createStudioWith(ana, profession.getId(), SERVICES, "null")
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("contacts"));

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isNotFound());
    }

    @Test
    void updateContacts_savesThemWithInternationalPhoneNumbers() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        updateContacts(ana, CONTACTS).andExpect(status().isOk());

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(jsonPath("$.specialistName").value("Мария Петрова"))
            .andExpect(jsonPath("$.phone").value("+359888123456"))
            .andExpect(jsonPath("$.address").value("ул. Шипка 1, София"))
            .andExpect(jsonPath("$.comesToClient").value(true))
            .andExpect(jsonPath("$.instagram").value("maria.nails"));
    }

    @Test
    void updateContacts_whenAFieldIsBlank_clearsIt() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());
        updateContacts(ana, CONTACTS).andExpect(status().isOk());

        updateContacts(ana,
            "{\"specialistName\":\"Мария\",\"phone\":\"0888 123 456\",\"instagram\":\"\",\"comesToClient\":false}")
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.instagram").isEmpty())
            .andExpect(jsonPath("$.address").isEmpty())
            .andExpect(jsonPath("$.comesToClient").value(false));
    }

    @Test
    void updateContacts_whenThePhoneIsInvalid_returns400WithAFieldError() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        updateContacts(ana, "{\"specialistName\":\"Мария\",\"phone\":\"123\",\"comesToClient\":false}")
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("phone"));
    }

    @Test
    void updateContacts_whenThePhoneIsBlank_returns400WithAFieldError() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        updateContacts(ana, "{\"specialistName\":\"Мария\",\"phone\":\"  \",\"comesToClient\":false}")
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("phone"));
    }

    @Test
    void updateContacts_whenTheNameIsBlank_returns400WithAFieldError() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        updateContacts(ana, "{\"specialistName\":\"  \",\"phone\":\"0888 123 456\",\"comesToClient\":false}")
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("specialistName"));
    }

    @Test
    void updateContacts_whenOwnerHasNoStudio_returns404() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        updateContacts(ana, CONTACTS)
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("STUDIO_NOT_FOUND"));
    }

    @Test
    void updateContacts_changesOnlyTheStudioOfTheLoggedInUser() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        LoggedInUser bobi = loginHelper.logInAsSpecialist("bobi@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());
        createStudio(bobi, "Боби Коса", profession.getId()).andExpect(status().isCreated());

        updateContacts(ana, CONTACTS).andExpect(status().isOk());

        mockMvc.perform(get(STUDIOS_URL).session(bobi.session()))
            .andExpect(jsonPath("$.phone").value("+359877000000"));
    }

    @Test
    void updateContacts_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(put(CONTACTS_URL).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(CONTACTS))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void updateContacts_whenCsrfTokenIsMissing_returns403() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(put(CONTACTS_URL).session(ana.session())
                .contentType(MediaType.APPLICATION_JSON).content(CONTACTS))
            .andExpect(status().isForbidden());
    }

    @Test
    void createStudio_withServicesAndContacts_savesEverythingAtOnce() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        Profession nails = professionRepository.findByCode("NAILS").orElseThrow();

        createStudioWith(ana, nails.getId(), SERVICES, CONTACTS)
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.phone").value("+359888123456"));

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(jsonPath("$.specialistName").value("Мария Петрова"))
            .andExpect(jsonPath("$.phone").value("+359888123456"));
        mockMvc.perform(get(CATEGORIES_URL).session(ana.session()))
            .andExpect(jsonPath("$[0].name").value("Nails"));
        mockMvc.perform(get(SERVICES_URL).session(ana.session()))
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[0].name").value("Маникюр"))
            .andExpect(jsonPath("$[0].categoryId").isNotEmpty())
            .andExpect(jsonPath("$[1].name").value("Педикюр"));
    }

    @Test
    void createStudio_withoutServices_addsNoCategory() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        createStudioWith(ana, profession.getId(), "[]", CONTACTS).andExpect(status().isCreated());

        mockMvc.perform(get(CATEGORIES_URL).session(ana.session()))
            .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void createStudio_whenTheContactPhoneIsInvalid_savesNothing() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        String contacts = "{\"specialistName\":\"Мария\",\"phone\":\"123\",\"comesToClient\":false}";

        createStudioWith(ana, profession.getId(), SERVICES, contacts)
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("contacts.phone"));

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isNotFound());
    }

    @Test
    void createStudio_whenAServiceIsInvalid_savesNothing() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        String services = "[{\"name\":\" \",\"durationMin\":60,\"bufferMin\":0,\"price\":30}]";

        createStudioWith(ana, profession.getId(), services, CONTACTS)
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("services[0].name"));

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isNotFound());
    }

    @Test
    void createStudio_whenSavingAServiceFails_keepsNoHalfMadeStudio() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        doThrow(new IllegalStateException("boom"))
            .when(offeredServiceService).addNewService(any(), any());

        createStudioWith(ana, profession.getId(), SERVICES, CONTACTS)
            .andExpect(status().isInternalServerError());

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(status().isNotFound());
    }

    private ResultActions findSlug(LoggedInUser user, String name) throws Exception {
        return mockMvc.perform(get(SLUG_URL).session(user.session())
            .param("studioName", name));
    }

    private ResultActions createStudioWith(LoggedInUser user, UUID professionId, String services, String contacts)
        throws Exception {
        String body = """
            {"studioName":"Мария Ногти","professionId":"%s","services":%s,"contacts":%s}
            """.formatted(professionId, services, contacts);
        return mockMvc.perform(post(STUDIOS_URL).session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions updateContacts(LoggedInUser user, String body) throws Exception {
        return mockMvc.perform(put(CONTACTS_URL).session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    @Test
    void changeTheme_savesTheNewTheme() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        changeTheme(ana, "{\"theme\":\"NOTT\"}")
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.theme").value("NOTT"));

        mockMvc.perform(get(STUDIOS_URL).session(ana.session()))
            .andExpect(jsonPath("$.theme").value("NOTT"));
    }

    @Test
    void changeTheme_leavesOtherStudiosAsTheyWere() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        LoggedInUser ivo = loginHelper.logInAsSpecialist("ivo@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());
        createStudio(ivo, "Ivo Fitness", profession.getId()).andExpect(status().isCreated());

        changeTheme(ana, "{\"theme\":\"NOTT\"}").andExpect(status().isOk());

        mockMvc.perform(get(STUDIOS_URL).session(ivo.session()))
            .andExpect(jsonPath("$.theme").value("FREYA"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", "{\"theme\":null}", "{\"theme\":\"PINK\"}"})
    void changeTheme_whenTheThemeIsMissingOrUnknown_returns400(String body) throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");
        createStudio(ana, "Мария Ногти", profession.getId()).andExpect(status().isCreated());

        changeTheme(ana, body).andExpect(status().isBadRequest());
    }

    @Test
    void changeTheme_whenTheUserHasNoStudio_returns404() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        changeTheme(ana, "{\"theme\":\"NOTT\"}").andExpect(status().isNotFound());
    }

    @Test
    void changeTheme_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(put(THEME_URL).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content("{\"theme\":\"NOTT\"}"))
            .andExpect(status().isUnauthorized());
    }

    private ResultActions changeTheme(LoggedInUser user, String body) throws Exception {
        return mockMvc.perform(put(THEME_URL).session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions createStudio(LoggedInUser user, String name, UUID professionId) throws Exception {
        return mockMvc.perform(post(STUDIOS_URL).session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(body(name, professionId)));
    }

    private static String body(String name, UUID professionId) {
        return "{\"studioName\":\"%s\",\"professionId\":\"%s\",\"contacts\":%s}"
            .formatted(name, professionId, OWN_CONTACTS);
    }
}
