package com.nykirie.verdandi.service;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

public class ReservedSlugsTest {
    @ParameterizedTest
    @ValueSource(strings = {
        "app", "admin", "api", "login", "register", "forgot",
        "reset", "pricing", "help", "legal", "m", "webhooks",
        "Admin", "LOGIN"})
    void reservedWordsAreRejected(String slug) {
        assertThat(ReservedSlugs.isReserved(slug)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"maria-nails", "studio-ana", "apple"})
    void nonReservedWordsAreAccepted(String slug) {
        assertThat(ReservedSlugs.isReserved(slug)).isFalse();
    }


}
