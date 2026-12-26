package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Without the dev profile there is no API description, although its paths need no login. */
@SpringBootTest
class OpenApiDisabledIT extends AbstractPostgresTest {

    @Autowired
    private WebApplicationContext context;

    @Test
    void apiDocsAndSwaggerUi_outsideDev_return404() throws Exception {
        MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();

        mockMvc.perform(get("/v3/api-docs"))
            .andExpect(status().isNotFound());
        mockMvc.perform(get("/swagger-ui/index.html"))
            .andExpect(status().isNotFound());
    }
}
