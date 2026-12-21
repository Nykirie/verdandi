package com.nykirie.verdandi.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class SlugifyTest {

    private static final String DATABASE_SLUG_FORMAT = "[a-z0-9]+(-[a-z0-9]+)*";

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
        "Мария Ногти                 | maria-nogti",
        "Щастие                      | shtastie",
        "Юлия                        | yulia",
        "Ия                          | ia",
        "Ъгъл                        | agal",
        "Жужу и Цецо                 | zhuzhu-i-tsetso",
        "Студио „Ана“ & Ко!          | studio-ana-ko",
        "'  --Hello   World--  '     | hello-world",
        "Café Bella                  | cafe-bella",
        "NAILS by Мила 2026          | nails-by-mila-2026",
        "!!!                         | ''"
    })
    void slugify_transliteratesAndCleansTheText(String text, String expectedSlug) {
        assertThat(Slugify.slugify(text)).isEqualTo(expectedSlug);
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
        "Мария           | maria",
        "Мариян          | mariyan",
        "Марийка         | mariyka",
        "Ия и Мария      | ia-i-maria"
    })
    void slugify_writesIaOnlyAtTheEndOfAWord(String text, String expectedSlug) {
        assertThat(Slugify.slugify(text)).isEqualTo(expectedSlug);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "а",
        "аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб-аб",
        "Студио „Ана“ & Ко!",
        "!Ана"
    })
    void slugify_resultIsShortAndMatchesTheDatabaseFormat(String text) {
        String slug = Slugify.slugify(text);

        assertThat(slug).hasSizeLessThanOrEqualTo(45).matches(DATABASE_SLUG_FORMAT);
    }

    @ParameterizedTest
    @ValueSource(strings = {"а", "ж", "щ"})
    void slugify_whenTextIsLong_cutsAt45CharsWithoutADashAtTheEnd(String letter) {
        String slug = Slugify.slugify((letter + "-").repeat(60));

        assertThat(slug).hasSizeLessThanOrEqualTo(45).doesNotEndWith("-");
    }

    @Test
    void slugify_whenMaxLengthIsGiven_cutsThereWithoutADashAtTheEnd() {
        assertThat(Slugify.slugify("Мария Иванова", 6)).isEqualTo("maria");
    }
}
