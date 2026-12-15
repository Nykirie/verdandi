package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.AbstractPostgresTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Own application context on purpose: {@code SecurityMockMvcRequestPostProcessors.csrf()} (used in other ITs)
 * swaps the token repository of the shared security filter, which would hide the real cookie here.
 */
@SpringBootTest(properties = "verdandi.test.isolated-context=csrf-cookie")
class CsrfCookieIT extends AbstractPostgresTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void csrf_whenCalledWithoutLogin_returns204AndSetsReadableXsrfCookie() throws Exception {
        mockMvc.perform(get("/api/v1/auth/csrf"))
            .andExpect(status().isNoContent())
            .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("XSRF-TOKEN=")))
            // React must be able to read the cookie, so it must not be HttpOnly
            .andExpect(header().string(HttpHeaders.SET_COOKIE, not(containsString("HttpOnly"))));
    }
}
