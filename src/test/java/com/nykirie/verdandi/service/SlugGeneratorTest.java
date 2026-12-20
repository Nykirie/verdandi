package com.nykirie.verdandi.service;

import com.nykirie.verdandi.exception.SlugIsReservedException;
import com.nykirie.verdandi.repository.StudioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SlugGeneratorTest {

    @Mock
    private StudioRepository studioRepository;

    @InjectMocks
    private SlugGenerator slugGenerator;

    @Test
    void generateSlug_whenSlugIsFree_returnsItWithoutANumber() {
        assertThat(slugGenerator.generateSlug("Мария Ногти")).isEqualTo("maria-nogti");
    }

    @Test
    void generateSlug_whenSlugIsTaken_addsNumberTwo() {
        when(studioRepository.existsBySlug("maria-nogti")).thenReturn(true);

        assertThat(slugGenerator.generateSlug("Мария Ногти")).isEqualTo("maria-nogti-2");
    }

    @Test
    void generateSlug_whenSlugAndNumberTwoAreTaken_addsNumberThree() {
        when(studioRepository.existsBySlug("maria-nogti")).thenReturn(true);
        when(studioRepository.existsBySlug("maria-nogti-2")).thenReturn(true);

        assertThat(slugGenerator.generateSlug("Мария Ногти")).isEqualTo("maria-nogti-3");
    }

    @ParameterizedTest
    @ValueSource(strings = {"Admin", "LOGIN", "  Help!  ", "Хелп"})
    void generateSlug_whenSlugIsReserved_throwsWithoutAskingTheDatabase(String name) {
        assertThatThrownBy(() -> slugGenerator.generateSlug(name))
            .isInstanceOf(SlugIsReservedException.class);

        verifyNoInteractions(studioRepository);
    }

    @Test
    void generateSlug_whenSlugIsReserved_reportsConflictWithItsCode() {
        assertThatThrownBy(() -> slugGenerator.generateSlug("Admin"))
            .isInstanceOfSatisfying(SlugIsReservedException.class, e -> {
                assertThat(e.getStatus()).isEqualTo(HttpStatus.CONFLICT);
                assertThat(e.getCode()).isEqualTo("SLUG_RESERVED");
            });
    }

    @Test
    void generateSlug_whenNameHasNoLettersOrDigits_usesTheDefaultSlug() {
        assertThat(slugGenerator.generateSlug("!!!")).isEqualTo("studio");
    }

    @Test
    void generateSlug_whenDefaultSlugIsTaken_addsNumberTwo() {
        when(studioRepository.existsBySlug("studio")).thenReturn(true);

        assertThat(slugGenerator.generateSlug("!!!")).isEqualTo("studio-2");
    }

    @Test
    void generatePersonalSlug_addsTheProfessionCodeToTheName() {
        assertThat(slugGenerator.generatePersonalSlug("Мария Иванова", "NAILS")).isEqualTo("maria-ivanova-nails");
    }

    @Test
    void generatePersonalSlug_whenProfessionIsOther_addsNothing() {
        assertThat(slugGenerator.generatePersonalSlug("Мария Иванова", "OTHER")).isEqualTo("maria-ivanova");
    }

    @Test
    void generatePersonalSlug_whenCodeHasAnUnderscore_writesItAsADash() {
        assertThat(slugGenerator.generatePersonalSlug("Ана", "HAIR_STYLIST")).isEqualTo("ana-hair-stylist");
    }

    @Test
    void generatePersonalSlug_whenNameIsLong_shortensTheNameAndKeepsTheProfession() {
        String slug = slugGenerator.generatePersonalSlug("а".repeat(60), "MASSAGE");

        assertThat(slug).endsWith("-massage").hasSize(45);
    }

    @Test
    void generatePersonalSlug_whenSlugIsTaken_addsNumberTwoAfterTheProfession() {
        when(studioRepository.existsBySlug("maria-ivanova-nails")).thenReturn(true);

        assertThat(slugGenerator.generatePersonalSlug("Мария Иванова", "NAILS")).isEqualTo("maria-ivanova-nails-2");
    }

    @Test
    void generatePersonalSlug_whenNameHasNoLetters_usesTheDefaultNameWithTheProfession() {
        assertThat(slugGenerator.generatePersonalSlug("!!!", "NAILS")).isEqualTo("studio-nails");
    }

    @Test
    void generatePersonalSlug_whenNameIsReservedAndProfessionIsOther_throws() {
        assertThatThrownBy(() -> slugGenerator.generatePersonalSlug("Admin", "OTHER"))
            .isInstanceOf(SlugIsReservedException.class);
    }
}
