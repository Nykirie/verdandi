package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.ProfessionResponse;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.exception.InvalidProfessionException;
import com.nykirie.verdandi.repository.ProfessionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProfessionServiceTest {

    @Mock
    private ProfessionRepository professionRepository;

    @InjectMocks
    private ProfessionService professionService;

    @Test
    void getAllActiveProfessions_returnsTheNameOfEachProfession() {
        when(professionRepository.findAllByActiveTrue()).thenReturn(List.of(
            new Profession("NAILS", "Nails technician"),
            new Profession("HAIR", "Hairstylist")));

        assertThat(professionService.getAllActiveProfessions())
            .extracting(ProfessionResponse::name)
            .containsExactly("Nails technician", "Hairstylist");
    }

    @Test
    void getAllActiveProfessions_whenThereAreNone_returnsAnEmptyList() {
        when(professionRepository.findAllByActiveTrue()).thenReturn(List.of());

        assertThat(professionService.getAllActiveProfessions()).isEmpty();
    }

    @Test
    void getAllProfessionsForAdmin_includesHiddenProfessions() {
        Profession hidden = new Profession("OLD", "Old profession");
        hidden.setActive(false);
        when(professionRepository.findAll()).thenReturn(List.of(new Profession("NAILS", "Nails technician"), hidden));

        assertThat(professionService.getAllProfessionsForAdmin())
            .extracting(ProfessionResponse::isActive)
            .containsExactly(true, false);
    }

    @Test
    void getActiveProfessionById_whenProfessionIsActive_returnsIt() {
        UUID id = UUID.randomUUID();
        when(professionRepository.findByIdAndActiveTrue(id))
            .thenReturn(Optional.of(new Profession("NAILS", "Nails technician")));

        ProfessionResponse response = professionService.getActiveProfessionById(id);

        assertThat(response.name()).isEqualTo("Nails technician");
        assertThat(response.isActive()).isTrue();
    }

    @Test
    void getActiveProfessionById_whenProfessionIsMissingOrHidden_throwsInvalidProfession() {
        UUID id = UUID.randomUUID();
        when(professionRepository.findByIdAndActiveTrue(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> professionService.getActiveProfessionById(id))
            .isInstanceOf(InvalidProfessionException.class);
    }
}
