package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.CreateStudioRequest;
import com.nykirie.verdandi.dto.ProfessionResponse;
import com.nykirie.verdandi.dto.StudioResponse;
import com.nykirie.verdandi.dto.UpdateThemeRequest;
import com.nykirie.verdandi.entity.Studio;
import com.nykirie.verdandi.entity.StudioTheme;
import com.nykirie.verdandi.exception.InvalidProfessionException;
import com.nykirie.verdandi.exception.SlugIsReservedException;
import com.nykirie.verdandi.exception.StudioLimitException;
import com.nykirie.verdandi.exception.StudioNotFoundException;
import com.nykirie.verdandi.repository.StudioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudioServiceTest {

    private static final UUID OWNER_ID = UUID.randomUUID();
    private static final UUID PROFESSION_ID = UUID.randomUUID();
    private static final String NAME = "Мария Ногти";
    private static final String SLUG = "maria-nogti";

    @Mock
    private StudioRepository studioRepository;
    @Mock
    private SlugGenerator slugGenerator;
    @Mock
    private ProfessionService professionService;

    @InjectMocks
    private StudioService studioService;

    @Test
    void createStudio_savesTheStudioWithTheOwnerTheProfessionTheNameAndTheGeneratedSlug() {
        givenActiveProfession();
        when(studioRepository.existsByOwnerId(OWNER_ID)).thenReturn(false);
        when(slugGenerator.generateSlug(NAME)).thenReturn(SLUG);
        when(studioRepository.save(any(Studio.class))).thenAnswer(invocation -> invocation.getArgument(0));

        StudioResponse response = studioService.createStudio(OWNER_ID, new CreateStudioRequest(NAME, PROFESSION_ID, List.of(), null));

        ArgumentCaptor<Studio> saved = ArgumentCaptor.forClass(Studio.class);
        verify(studioRepository).save(saved.capture());
        assertThat(saved.getValue().getOwnerId()).isEqualTo(OWNER_ID);
        assertThat(saved.getValue().getProfessionId()).isEqualTo(PROFESSION_ID);
        assertThat(saved.getValue().getName()).isEqualTo(NAME);
        assertThat(saved.getValue().getSlug()).isEqualTo(SLUG);
        assertThat(response.studioName()).isEqualTo(NAME);
        assertThat(response.slug()).isEqualTo(SLUG);
    }

    @Test
    void createStudio_whenOwnerAlreadyHasAStudio_throwsAndSavesNothing() {
        givenActiveProfession();
        when(studioRepository.existsByOwnerId(OWNER_ID)).thenReturn(true);

        assertThatThrownBy(() -> studioService.createStudio(OWNER_ID, new CreateStudioRequest(NAME, PROFESSION_ID, List.of(), null)))
            .isInstanceOf(StudioLimitException.class);

        verify(studioRepository, never()).save(any());
    }

    @Test
    void createStudio_whenProfessionIsNotActive_throwsAndSavesNothing() {
        when(professionService.getActiveProfessionById(PROFESSION_ID))
            .thenThrow(new InvalidProfessionException("not active"));

        assertThatThrownBy(() -> studioService.createStudio(OWNER_ID, new CreateStudioRequest(NAME, PROFESSION_ID, List.of(), null)))
            .isInstanceOf(InvalidProfessionException.class);

        verify(studioRepository, never()).save(any());
    }

    @Test
    void createStudio_whenSlugIsReserved_throwsAndSavesNothing() {
        givenActiveProfession();
        when(slugGenerator.generateSlug("Admin")).thenThrow(new SlugIsReservedException("reserved"));

        assertThatThrownBy(() -> studioService.createStudio(OWNER_ID, new CreateStudioRequest("Admin", PROFESSION_ID, List.of(), null)))
            .isInstanceOf(SlugIsReservedException.class);

        verify(studioRepository, never()).save(any());
    }

    @Test
    void findStudioBySlug_returnsTheStudioWithThatSlug() {
        Studio studio = new Studio(OWNER_ID, PROFESSION_ID, SLUG, NAME);
        when(studioRepository.findBySlug(SLUG)).thenReturn(Optional.of(studio));

        StudioResponse response = studioService.findStudioBySlug(SLUG);

        assertThat(response.studioName()).isEqualTo(NAME);
    }

    @Test
    void findStudioBySlug_whenNoStudioHasIt_throwsStudioNotFound() {
        when(studioRepository.findBySlug(SLUG)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studioService.findStudioBySlug(SLUG))
            .isInstanceOf(StudioNotFoundException.class);
    }

    @Test
    void changeStudioTheme_setsTheThemeOfTheOwnersStudio() {
        Studio studio = new Studio(OWNER_ID, PROFESSION_ID, SLUG, NAME);
        when(studioRepository.findByOwnerId(OWNER_ID)).thenReturn(Optional.of(studio));
        when(studioRepository.save(studio)).thenReturn(studio);

        StudioResponse response = studioService.changeStudioTheme(OWNER_ID, new UpdateThemeRequest(StudioTheme.NOTT));

        assertThat(response.theme()).isEqualTo(StudioTheme.NOTT);
    }

    @Test
    void changeStudioTheme_whenTheOwnerHasNoStudio_throwsAndSavesNothing() {
        when(studioRepository.findByOwnerId(OWNER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studioService.changeStudioTheme(OWNER_ID, new UpdateThemeRequest(StudioTheme.NOTT)))
            .isInstanceOf(StudioNotFoundException.class);

        verify(studioRepository, never()).save(any());
    }

    @Test
    void getStudioForOwner_returnsTheStudioOfTheOwner() {
        Studio studio = new Studio(OWNER_ID, PROFESSION_ID, SLUG, NAME);
        when(studioRepository.findByOwnerId(OWNER_ID)).thenReturn(Optional.of(studio));

        StudioResponse response = studioService.getStudioForOwner(OWNER_ID);

        assertThat(response.slug()).isEqualTo(SLUG);
        assertThat(response.studioName()).isEqualTo(NAME);
    }

    @Test
    void getStudioForOwner_whenOwnerHasNone_throwsStudioNotFound() {
        when(studioRepository.findByOwnerId(OWNER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studioService.getStudioForOwner(OWNER_ID))
            .isInstanceOf(StudioNotFoundException.class);
    }

    private void givenActiveProfession() {
        when(professionService.getActiveProfessionById(PROFESSION_ID))
            .thenReturn(new ProfessionResponse(PROFESSION_ID, "NAILS", "Nails technician", true));
    }
}
