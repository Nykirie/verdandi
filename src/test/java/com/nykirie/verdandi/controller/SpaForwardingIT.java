package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Needs the React build in target/classes/static/app, which frontend-maven-plugin
 * creates in generate-resources, before the tests run.
 */
@SpringBootTest
class SpaForwardingIT extends AbstractPostgresTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void indexHtml_isServedAsStaticFile() throws Exception {
        mockMvc.perform(get("/app/index.html"))
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_HTML));
    }

    @Test
    void appRoute_whenNotLoggedIn_returnsIndexHtml() throws Exception {
        mockMvc.perform(get("/app/login"))
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_HTML));
    }

    @Test
    void nestedAppRoute_returnsIndexHtml() throws Exception {
        mockMvc.perform(get("/app/settings/profile"))
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_HTML));
    }

    @Test
    void appRoot_returnsIndexHtml() throws Exception {
        // MockMvc does not follow forwards, so the forward target is checked instead
        mockMvc.perform(get("/app/"))
            .andExpect(status().isOk())
            .andExpect(forwardedUrl("/app/index.html"));
    }

    @Test
    void appRootWithoutSlash_returnsIndexHtml() throws Exception {
        // MockMvc does not follow forwards, so the forward target is checked instead
        mockMvc.perform(get("/app"))
            .andExpect(status().isOk())
            .andExpect(forwardedUrl("/app/index.html"));
    }

    @Test
    void missingStaticFile_returns404() throws Exception {
        mockMvc.perform(get("/app/missing.js"))
            .andExpect(status().isNotFound());
    }
}
