package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.controller.LoginHelper.LoggedInUser;
import com.nykirie.verdandi.entity.OfferedService;
import com.nykirie.verdandi.entity.ServiceCategory;
import com.nykirie.verdandi.entity.Studio;
import com.nykirie.verdandi.entity.StudioTheme;
import com.nykirie.verdandi.repository.AppUserRepository;
import com.nykirie.verdandi.repository.OfferedServiceRepository;
import com.nykirie.verdandi.repository.ProfessionRepository;
import com.nykirie.verdandi.repository.ServiceCategoryRepository;
import com.nykirie.verdandi.repository.StudioRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.stringContainsInOrder;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class PublicPageControllerIT extends AbstractPostgresTest {

    @Autowired
    private WebApplicationContext context;
    @Autowired
    private StudioRepository studioRepository;
    @Autowired
    private ProfessionRepository professionRepository;
    @Autowired
    private OfferedServiceRepository offeredServiceRepository;
    @Autowired
    private ServiceCategoryRepository categoryRepository;
    @Autowired
    private AppUserRepository appUserRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        cleanUp();
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @AfterEach
    void cleanUp() {
        offeredServiceRepository.deleteAll();
        categoryRepository.deleteAll();
        studioRepository.deleteAll();
        appUserRepository.deleteAll();
    }

    @Test
    void studioPage_whenNotLoggedIn_showsTheStudioName() throws Exception {
        saveStudio("maria-nogti", "Мария Ногти");

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_HTML))
            .andExpect(content().string(containsString("Мария Ногти")));
    }

    @Test
    void studioPage_escapesTheStudioName() throws Exception {
        saveStudio("sneaky", "<script>alert(1)</script>");

        mockMvc.perform(get("/sneaky"))
            .andExpect(status().isOk())
            .andExpect(content().string(containsString("&lt;script&gt;")))
            .andExpect(content().string(not(containsString("<script>alert"))));
    }

    @Test
    void studioPage_whenTheSlugIsUnknown_returns404NotJson() throws Exception {
        String contentType = mockMvc.perform(get("/nobody-here"))
            .andExpect(status().isNotFound())
            .andReturn().getResponse().getContentType();

        // the page is for people: errors are pages, not ApiError
        assertThat(String.valueOf(contentType)).doesNotContain("json");
    }

    @Test
    void studioPage_listsActiveServicesAndNotHiddenOnes() throws Exception {
        UUID studioId = saveStudio("maria-nogti", "Мария Ногти").getId();
        offeredServiceRepository.save(service(studioId, "Gel manicure", 1));
        OfferedService hidden = service(studioId, "Secret pedicure", 2);
        hidden.setActive(false);
        offeredServiceRepository.save(hidden);

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().string(containsString("Gel manicure")))
            .andExpect(content().string(not(containsString("Secret pedicure"))))
            // without categories there is nothing to tell apart
            .andExpect(content().string(not(containsString("<h2"))));
    }

    @Test
    void studioPage_showsServicesUnderTheirCategoryAndHidesHiddenCategories() throws Exception {
        UUID studioId = saveStudio("maria-nogti", "Мария Ногти").getId();
        ServiceCategory nails = categoryRepository.save(new ServiceCategory(studioId, "Nails", 1));
        ServiceCategory hair = new ServiceCategory(studioId, "Hair", 2);
        hair.setActive(false);
        categoryRepository.save(hair);
        categoryRepository.save(new ServiceCategory(studioId, "Empty", 3));
        saveInCategory(service(studioId, "Gel manicure", 1), nails);
        saveInCategory(service(studioId, "Haircut", 2), hair);

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().string(stringContainsInOrder("Nails", "Gel manicure")))
            .andExpect(content().string(not(containsString("Haircut"))))
            .andExpect(content().string(not(containsString("Empty"))));
    }

    @Test
    void studioPage_linksToPhoneViberWhatsAppAndInstagram() throws Exception {
        Studio studio = saveStudio("maria-nogti", "Мария Ногти");
        studio.setPhone("+359888123456");
        studio.setInstagram("maria.nails");
        studioRepository.save(studio);

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().string(containsString("href=\"tel:+359888123456\"")))
            .andExpect(content().string(containsString("href=\"viber://chat?number=%2B359888123456\"")))
            .andExpect(content().string(containsString("href=\"https://wa.me/359888123456\"")))
            .andExpect(content().string(containsString("href=\"https://instagram.com/maria.nails\"")));
    }

    @Test
    void studioPage_whenThereIsNoInstagram_hasNoInstagramLink() throws Exception {
        Studio studio = saveStudio("maria-nogti", "Мария Ногти");
        studio.setPhone("+359888123456");
        studioRepository.save(studio);

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().string(not(containsString("instagram.com"))));
    }

    @Test
    void studioPage_whenInstagramWasTypedWithAt_linksToTheProfile() throws Exception {
        Studio studio = saveStudio("maria-nogti", "Мария Ногти");
        studio.setPhone("+359888123456");
        studio.setInstagram("@maria.nails");
        studioRepository.save(studio);

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().string(containsString("href=\"https://instagram.com/maria.nails\"")));
    }

    @Test
    void studioPage_linksAStylesheetThatIsServedWithoutLogin() throws Exception {
        saveStudio("maria-nogti", "Мария Ногти");

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(content().string(containsString("href=\"/app/page.css\"")));
        mockMvc.perform(get("/app/page.css"))
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith("text/css"));
    }

    @Test
    void studioPage_showsPricesInEurosAndFreeForZero() throws Exception {
        UUID studioId = saveStudio("maria-nogti", "Мария Ногти").getId();
        offeredServiceRepository.save(service(studioId, "Gel manicure", 1));
        offeredServiceRepository.save(
            new OfferedService(studioId, "Consultation", 30, 0, BigDecimal.ZERO, 2));

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().string(stringContainsInOrder("€25.00", "Free")));
    }

    @Test
    void studioPage_showsTheServiceDescription() throws Exception {
        UUID studioId = saveStudio("maria-nogti", "Мария Ногти").getId();
        OfferedService manicure = service(studioId, "Gel manicure", 1);
        manicure.setDescription("Shaping, cuticles and gel polish");
        offeredServiceRepository.save(manicure);

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().string(containsString("Shaping, cuticles and gel polish")));
    }

    @Test
    void newStudio_getsTheFreyaTheme() throws Exception {
        UUID studioId = saveStudio("maria-nogti", "Мария Ногти").getId();

        assertThat(studioRepository.findById(studioId).orElseThrow().getTheme()).isEqualTo(StudioTheme.FREYA);
    }

    @Test
    void studioPage_usesTheThemeOfTheStudio() throws Exception {
        Studio studio = saveStudio("maria-nogti", "Мария Ногти");
        studio.setTheme(StudioTheme.SAGA);
        studioRepository.save(studio);

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(status().isOk())
            .andExpect(content().string(containsString("data-theme=\"SAGA\"")));
    }

    @Test
    void stylesheet_hasColoursForEveryTheme() throws Exception {
        String css = mockMvc.perform(get("/app/page.css"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();

        // the build may drop the quotes around the value
        for (StudioTheme theme : StudioTheme.values()) {
            assertThat(css).containsPattern("data-theme=\"?" + theme.name());
        }
    }

    @Test
    void studioPage_withoutServices_saysTheyAreComing() throws Exception {
        saveStudio("maria-nogti", "Мария Ногти");

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(content().string(containsString("Services are coming soon.")));
    }

    @Test
    void studioPage_mayBeFramedOnlyByOurOwnSite() throws Exception {
        saveStudio("maria-nogti", "Мария Ногти");

        mockMvc.perform(get("/maria-nogti"))
            .andExpect(header().string("X-Frame-Options", "SAMEORIGIN"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"/app/index.html", "/app/settings", "/app", "/api/v1/studios"})
    void everythingElse_mayNotBeFramed(String url) throws Exception {
        mockMvc.perform(get(url))
            .andExpect(header().string("X-Frame-Options", "DENY"));
    }

    private void saveInCategory(OfferedService service, ServiceCategory category) {
        service.setCategoryId(category.getId());
        offeredServiceRepository.save(service);
    }

    private static OfferedService service(UUID studioId, String name, int sortOrder) {
        return new OfferedService(studioId, name, 60, 0, new BigDecimal("25.00"), sortOrder);
    }

    private Studio saveStudio(String slug, String name) throws Exception {
        LoggedInUser owner = new LoginHelper(mockMvc, appUserRepository, passwordEncoder)
            .logInAsSpecialist(slug + "@example.com");
        UUID professionId = professionRepository.findByCode("NAILS").orElseThrow().getId();
        return studioRepository.save(new Studio(owner.id(), professionId, slug, name));
    }
}
