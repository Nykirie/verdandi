package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.controller.LoginHelper.LoggedInUser;
import com.nykirie.verdandi.entity.OfferedService;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.entity.ServiceCategory;
import com.nykirie.verdandi.entity.Studio;
import com.nykirie.verdandi.repository.AppUserRepository;
import com.nykirie.verdandi.repository.OfferedServiceRepository;
import com.nykirie.verdandi.repository.ProfessionRepository;
import com.nykirie.verdandi.repository.ServiceCategoryRepository;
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

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class OfferedServiceControllerIT extends AbstractPostgresTest {

    private static final String SERVICES_URL = "/api/v1/services";

    @Autowired
    private WebApplicationContext context;
    @Autowired
    private AppUserRepository appUserRepository;
    @Autowired
    private StudioRepository studioRepository;
    @Autowired
    private ProfessionRepository professionRepository;
    @Autowired
    private OfferedServiceRepository offeredServiceRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private ServiceCategoryRepository categoryRepository;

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
    void getServices_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get(SERVICES_URL))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void getServices_whenUserHasNoStudio_returns404() throws Exception {
        LoggedInUser ana = loginHelper.logInAsSpecialist("ana@example.com");

        mockMvc.perform(get(SERVICES_URL).session(ana.session()))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("STUDIO_NOT_FOUND"));
    }

    @Test
    void addService_numbersThemInOrderAndOnlyTheOwnerSeesThem() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        LoggedInUser bobi = userWithStudio("bobi@example.com", "bobi-nails");

        add(ana, body("Manicure"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.sortOrder").value(1));
        add(ana, body("Pedicure"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.sortOrder").value(2));

        mockMvc.perform(get(SERVICES_URL).session(ana.session()))
            .andExpect(jsonPath("$[0].name").value("Manicure"))
            .andExpect(jsonPath("$[1].name").value("Pedicure"));
        mockMvc.perform(get(SERVICES_URL).session(bobi.session()))
            .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void addService_whenInvalid_returns400AndSavesNothing() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");

        add(ana, body(" "))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
            .andExpect(jsonPath("$.fieldErrors[0].field").value("name"));
        assertThat(offeredServiceRepository.count()).isZero();
    }

    @Test
    void addService_keepsTheOptionalDescription() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");

        add(ana, bodyWithDescription("  Cleaning and polish  "))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.description").value("Cleaning and polish"));
        add(ana, bodyWithDescription("   "))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.description").doesNotExist());
    }

    @Test
    void addService_whenTheDescriptionIsTooLong_returns400() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");

        add(ana, bodyWithDescription("a".repeat(501)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors[0].field").value("description"));
    }

    @Test
    void addService_putsItInTheOwnCategory() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID hands = categoryOf(ana, "Hands");

        add(ana, bodyInCategory(hands))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.categoryId").value(hands.toString()));
    }

    @Test
    void addService_whenTheCategoryBelongsToAnotherStudio_returns404() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        LoggedInUser bobi = userWithStudio("bobi@example.com", "bobi-nails");

        add(bobi, bodyInCategory(categoryOf(ana, "Hands")))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("CATEGORY_NOT_FOUND"));
        assertThat(offeredServiceRepository.count()).isZero();
    }

    @Test
    void reorderServices_movesAServiceIntoACategory() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID hands = categoryOf(ana, "Hands");
        UUID id = serviceOf(ana);

        send(ana, "{\"services\":[{\"serviceId\":\"%s\",\"categoryId\":\"%s\"}]}".formatted(id, hands))
            .andExpect(status().isNoContent());

        assertThat(offeredServiceRepository.findById(id)).map(OfferedService::getCategoryId).contains(hands);
    }

    @Test
    void updateService_changesTheService() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID id = serviceOf(ana);

        update(ana, id, body("Gel manicure"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Gel manicure"));

        assertThat(offeredServiceRepository.findById(id)).map(OfferedService::getName).contains("Gel manicure");
    }

    @Test
    void updateService_whenItBelongsToAnotherStudio_returns404AndKeepsIt() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        LoggedInUser bobi = userWithStudio("bobi@example.com", "bobi-nails");
        UUID anasService = serviceOf(ana);

        update(bobi, anasService, body("Stolen"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("SERVICE_NOT_FOUND"));

        assertThat(offeredServiceRepository.findById(anasService)).map(OfferedService::getName).contains("Manicure");
    }

    @Test
    void removeService_deletesIt() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID id = serviceOf(ana);

        remove(ana, id).andExpect(status().isNoContent());

        assertThat(offeredServiceRepository.findById(id)).isEmpty();
    }

    @Test
    void removeService_whenItBelongsToAnotherStudio_returns404AndKeepsIt() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        LoggedInUser bobi = userWithStudio("bobi@example.com", "bobi-nails");
        UUID anasService = serviceOf(ana);

        remove(bobi, anasService)
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("SERVICE_NOT_FOUND"));

        assertThat(offeredServiceRepository.findById(anasService)).isPresent();
    }

    @Test
    void reorderServices_savesTheNewOrder() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID first = serviceOf(ana);
        UUID second = serviceOf(ana);

        reorder(ana, second, first).andExpect(status().isNoContent());

        assertThat(offeredServiceRepository.findById(second)).map(OfferedService::getSortOrder).contains(1);
        assertThat(offeredServiceRepository.findById(first)).map(OfferedService::getSortOrder).contains(2);
    }

    @Test
    void reorderServices_whenOneBelongsToAnotherStudio_returns404() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        LoggedInUser bobi = userWithStudio("bobi@example.com", "bobi-nails");

        reorder(bobi, serviceOf(bobi), serviceOf(ana))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("SERVICE_NOT_FOUND"));
    }

    @Test
    void reorderServices_whenTheListIsNotComplete_returns409() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID first = serviceOf(ana);
        serviceOf(ana);

        reorder(ana, first)
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("SERVICE_LIST_CHANGED"));
    }

    @Test
    void setServiceVisibility_hidesTheService() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID id = serviceOf(ana);

        hide(ana, id).andExpect(status().isNoContent());

        assertThat(offeredServiceRepository.findById(id)).map(OfferedService::isActive).contains(false);
    }

    @Test
    void setServiceVisibility_whenItBelongsToAnotherStudio_returns404() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        LoggedInUser bobi = userWithStudio("bobi@example.com", "bobi-nails");
        UUID id = serviceOf(ana);

        hide(bobi, id).andExpect(status().isNotFound());

        assertThat(offeredServiceRepository.findById(id)).map(OfferedService::isActive).contains(true);
    }

    @Test
    void removeService_whenTheIdIsNotAUuid_returns400() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");

        mockMvc.perform(delete(SERVICES_URL + "/abc").session(ana.session()).with(csrf()))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    private ResultActions hide(LoggedInUser user, UUID id) throws Exception {
        return mockMvc.perform(put(SERVICES_URL + "/" + id + "/visibility").session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content("{\"isActive\":false}"));
    }

    private ResultActions reorder(LoggedInUser user, UUID... ids) throws Exception {
        String json = Arrays.stream(ids).map("{\"serviceId\":\"%s\"}"::formatted)
            .collect(Collectors.joining(",", "{\"services\":[", "]}"));
        return send(user, json);
    }

    private ResultActions send(LoggedInUser user, String json) throws Exception {
        return mockMvc.perform(put(SERVICES_URL + "/order").session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private UUID categoryOf(LoggedInUser user, String name) {
        UUID studioId = studioRepository.findByOwnerId(user.id()).orElseThrow().getId();
        return categoryRepository.save(new ServiceCategory(studioId, name, 1)).getId();
    }

    private static String bodyInCategory(UUID categoryId) {
        return body("Manicure").replace("}", ",\"categoryId\":\"%s\"}".formatted(categoryId));
    }

    private ResultActions remove(LoggedInUser user, UUID id) throws Exception {
        return mockMvc.perform(delete(SERVICES_URL + "/" + id).session(user.session()).with(csrf()));
    }

    private LoggedInUser userWithStudio(String email, String slug) throws Exception {
        LoggedInUser user = loginHelper.logInAsSpecialist(email);
        studioRepository.save(new Studio(user.id(), profession.getId(), slug, "Studio"));
        return user;
    }

    private UUID serviceOf(LoggedInUser user) {
        UUID studioId = studioRepository.findByOwnerId(user.id()).orElseThrow().getId();
        return offeredServiceRepository
            .save(new OfferedService(studioId, "Manicure", 60, 0, new BigDecimal("25.00"), 1))
            .getId();
    }

    private ResultActions add(LoggedInUser user, String json) throws Exception {
        return mockMvc.perform(post(SERVICES_URL).session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private ResultActions update(LoggedInUser user, UUID id, String json) throws Exception {
        return mockMvc.perform(put(SERVICES_URL + "/" + id).session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private static String bodyWithDescription(String description) {
        return body("Manicure").replace("}", ",\"description\":\"%s\"}".formatted(description));
    }

    private static String body(String name) {
        return "{\"name\":\"%s\",\"durationMin\":60,\"bufferMin\":0,\"price\":25.00}".formatted(name);
    }
}
