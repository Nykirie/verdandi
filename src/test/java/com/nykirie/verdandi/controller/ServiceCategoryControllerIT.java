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
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.util.UUID;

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
class ServiceCategoryControllerIT extends AbstractPostgresTest {

    private static final String URL = "/api/v1/service-categories";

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
    private ServiceCategoryRepository categoryRepository;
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
        profession = professionRepository.save(new Profession(code, "Test profession"));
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
    void getCategories_whenNotLoggedIn_returns401() throws Exception {
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
    }

    @Test
    void addCategory_keepsItEmptyAndOnlyTheOwnerSeesIt() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        LoggedInUser bobi = userWithStudio("bobi@example.com", "bobi-nails");

        send(ana, post(URL), name("  Hands "))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name").value("Hands"));

        mockMvc.perform(get(URL).session(ana.session())).andExpect(jsonPath("$[0].name").value("Hands"));
        mockMvc.perform(get(URL).session(bobi.session())).andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void addCategory_whenTheNameIsTaken_returns409() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        categoryOf(ana, "Hands", 1);

        send(ana, post(URL), name("hands"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("CATEGORY_EXISTS"));
    }

    @Test
    void addCategory_whenTheNameIsBlank_returns400() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");

        send(ana, post(URL), name(" ")).andExpect(status().isBadRequest());
    }

    @Test
    void renameCategory_whenItBelongsToAnotherStudio_returns404() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        LoggedInUser bobi = userWithStudio("bobi@example.com", "bobi-nails");
        UUID hands = categoryOf(ana, "Hands", 1);

        send(bobi, put(URL + "/" + hands), name("Stolen")).andExpect(status().isNotFound());

        assertThat(categoryRepository.findById(hands)).map(ServiceCategory::getName).contains("Hands");
    }

    @Test
    void removeCategory_keepsItsServicesWithoutACategory() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID hands = categoryOf(ana, "Hands", 1);
        OfferedService service = new OfferedService(studioOf(ana), "Manicure", 60, 0, new BigDecimal("25.00"), 1);
        service.setCategoryId(hands);
        UUID serviceId = offeredServiceRepository.save(service).getId();

        mockMvc.perform(delete(URL + "/" + hands).session(ana.session()).with(csrf()))
            .andExpect(status().isNoContent());

        assertThat(offeredServiceRepository.findById(serviceId)).isPresent()
            .get().extracting(OfferedService::getCategoryId).isNull();
    }

    @Test
    void reorderCategories_savesTheNewOrder() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID hands = categoryOf(ana, "Hands", 1);
        UUID feet = categoryOf(ana, "Feet", 2);

        send(ana, put(URL + "/order"), "{\"categoryIds\":[\"%s\",\"%s\"]}".formatted(feet, hands))
            .andExpect(status().isNoContent());

        mockMvc.perform(get(URL).session(ana.session())).andExpect(jsonPath("$[0].name").value("Feet"));
    }

    @Test
    void setCategoryVisibility_hidesTheCategory() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID hands = categoryOf(ana, "Hands", 1);

        send(ana, put(URL + "/" + hands + "/visibility"), "{\"isActive\":false}")
            .andExpect(status().isNoContent());

        mockMvc.perform(get(URL).session(ana.session())).andExpect(jsonPath("$[0].active").value(false));
    }

    @Test
    void setCategoryVisibility_whenTheValueIsMissing_returns400() throws Exception {
        LoggedInUser ana = userWithStudio("ana@example.com", "ana-nails");
        UUID hands = categoryOf(ana, "Hands", 1);

        send(ana, put(URL + "/" + hands + "/visibility"), "{}").andExpect(status().isBadRequest());
    }

    private ResultActions send(LoggedInUser user, MockHttpServletRequestBuilder request, String json)
        throws Exception {
        return mockMvc.perform(request.session(user.session()).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private static String name(String name) {
        return "{\"name\":\"%s\"}".formatted(name);
    }

    private LoggedInUser userWithStudio(String email, String slug) throws Exception {
        LoggedInUser user = loginHelper.logInAsSpecialist(email);
        studioRepository.save(new Studio(user.id(), profession.getId(), slug, "Studio"));
        return user;
    }

    private UUID studioOf(LoggedInUser user) {
        return studioRepository.findByOwnerId(user.id()).orElseThrow().getId();
    }

    private UUID categoryOf(LoggedInUser user, String name, int sortOrder) {
        return categoryRepository.save(new ServiceCategory(studioOf(user), name, sortOrder)).getId();
    }
}
