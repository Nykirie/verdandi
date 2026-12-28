package com.nykirie.verdandi.service;

import com.nykirie.verdandi.entity.StudioTheme;
import com.nykirie.verdandi.dto.ReorderCategoriesRequest;
import com.nykirie.verdandi.dto.ServiceCategoryRequest;
import com.nykirie.verdandi.dto.ServiceCategoryResponse;
import com.nykirie.verdandi.dto.StudioResponse;
import com.nykirie.verdandi.entity.ServiceCategory;
import com.nykirie.verdandi.exception.CategoryExistsException;
import com.nykirie.verdandi.exception.CategoryNotFoundException;
import com.nykirie.verdandi.exception.ServiceListChangedException;
import com.nykirie.verdandi.repository.ServiceCategoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    private static final UUID OWNER_ID = UUID.randomUUID();
    private static final UUID STUDIO_ID = UUID.randomUUID();

    @Mock
    private StudioService studioService;
    @Mock
    private ServiceCategoryRepository repository;

    @InjectMocks
    private CategoryService categoryService;

    @BeforeEach
    void setUp() {
        when(studioService.getStudioForOwner(OWNER_ID))
            .thenReturn(new StudioResponse(STUDIO_ID, OWNER_ID, UUID.randomUUID(), "maria", "Maria", null, null, null, null, false, StudioTheme.FREYA));
    }

    @Test
    void addCategory_stripsTheNameAndPutsTheCategoryLast() {
        when(repository.findByStudioIdAndNameIgnoreCase(STUDIO_ID, "Nails")).thenReturn(Optional.empty());
        when(repository.findMaxSortOrder(STUDIO_ID)).thenReturn(2);
        when(repository.save(any(ServiceCategory.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ServiceCategoryResponse response =
            categoryService.addCategory(OWNER_ID, new ServiceCategoryRequest("  Nails "));

        assertThat(response.name()).isEqualTo("Nails");
        verify(repository).save(argThat(category -> category.getSortOrder() == 3));
    }

    @Test
    void addCategory_whenTheNameIsTaken_savesNothing() {
        when(repository.findByStudioIdAndNameIgnoreCase(STUDIO_ID, "Nails"))
            .thenReturn(Optional.of(category("Nails", 1)));

        assertThatThrownBy(() -> categoryService.addCategory(OWNER_ID, new ServiceCategoryRequest("Nails")))
            .isInstanceOf(CategoryExistsException.class);

        verify(repository, never()).save(any());
    }

    @Test
    void renameCategory_canChangeOnlyTheLetterCaseOfItsOwnName() {
        ServiceCategory nails = category("nails", 1);
        when(repository.findByIdAndStudioId(nails.getId(), STUDIO_ID)).thenReturn(Optional.of(nails));
        when(repository.findByStudioIdAndNameIgnoreCase(STUDIO_ID, "Nails")).thenReturn(Optional.of(nails));

        categoryService.renameCategory(OWNER_ID, nails.getId(), new ServiceCategoryRequest("Nails"));

        assertThat(nails.getName()).isEqualTo("Nails");
    }

    @Test
    void renameCategory_whenAnotherOneHasTheName_keepsTheOldName() {
        ServiceCategory nails = category("Nails", 1);
        when(repository.findByIdAndStudioId(nails.getId(), STUDIO_ID)).thenReturn(Optional.of(nails));
        when(repository.findByStudioIdAndNameIgnoreCase(STUDIO_ID, "Hands"))
            .thenReturn(Optional.of(category("Hands", 2)));

        assertThatThrownBy(() -> categoryService.renameCategory(OWNER_ID, nails.getId(),
            new ServiceCategoryRequest("Hands")))
            .isInstanceOf(CategoryExistsException.class);

        assertThat(nails.getName()).isEqualTo("Nails");
    }

    @Test
    void reorderCategories_numbersThemFromOne() {
        ServiceCategory hands = category("Hands", 1);
        ServiceCategory feet = category("Feet", 2);
        when(repository.findAllByStudioIdOrderBySortOrder(STUDIO_ID)).thenReturn(List.of(hands, feet));

        categoryService.reorderCategories(OWNER_ID, order(feet.getId(), hands.getId()));

        assertThat(feet.getSortOrder()).isEqualTo(1);
        assertThat(hands.getSortOrder()).isEqualTo(2);
    }

    @Test
    void reorderCategories_whenOneIsUnknown_throwsNotFound() {
        when(repository.findAllByStudioIdOrderBySortOrder(STUDIO_ID)).thenReturn(List.of(category("Hands", 1)));

        assertThatThrownBy(() -> categoryService.reorderCategories(OWNER_ID, order(UUID.randomUUID())))
            .isInstanceOf(CategoryNotFoundException.class);
    }

    @Test
    void reorderCategories_whenOneIsMissing_throwsListChanged() {
        ServiceCategory hands = category("Hands", 1);
        when(repository.findAllByStudioIdOrderBySortOrder(STUDIO_ID))
            .thenReturn(List.of(hands, category("Feet", 2)));

        assertThatThrownBy(() -> categoryService.reorderCategories(OWNER_ID, order(hands.getId())))
            .isInstanceOf(ServiceListChangedException.class);
    }

    private static ReorderCategoriesRequest order(UUID... ids) {
        return new ReorderCategoriesRequest(List.of(ids));
    }

    private static ServiceCategory category(String name, int sortOrder) {
        ServiceCategory category = new ServiceCategory(STUDIO_ID, name, sortOrder);
        ReflectionTestUtils.setField(category, "id", UUID.randomUUID());
        return category;
    }
}
