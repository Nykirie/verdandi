package com.nykirie.verdandi.service;

import com.nykirie.verdandi.entity.StudioTheme;
import com.nykirie.verdandi.dto.OfferServiceRequest;
import com.nykirie.verdandi.dto.OfferedServiceResponse;
import com.nykirie.verdandi.dto.ReorderServicesRequest;
import com.nykirie.verdandi.dto.ReorderServicesRequest.Position;
import com.nykirie.verdandi.dto.ServiceTemplateResponse;
import com.nykirie.verdandi.dto.StudioResponse;
import com.nykirie.verdandi.entity.OfferedService;
import com.nykirie.verdandi.entity.ServiceCategory;
import com.nykirie.verdandi.entity.ServiceTemplate;
import com.nykirie.verdandi.exception.CategoryNotFoundException;
import com.nykirie.verdandi.exception.OfferedServiceNotFoundException;
import com.nykirie.verdandi.exception.ServiceListChangedException;
import com.nykirie.verdandi.repository.OfferedServiceRepository;
import com.nykirie.verdandi.repository.ServiceCategoryRepository;
import com.nykirie.verdandi.repository.ServiceTemplateRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OfferedServiceServiceTest {

    private static final UUID OWNER_ID = UUID.randomUUID();
    private static final UUID STUDIO_ID = UUID.randomUUID();

    @Mock
    private StudioService studioService;
    @Mock
    private OfferedServiceRepository repository;
    @Mock
    private ServiceTemplateRepository templateRepository;
    @Mock
    private ServiceCategoryRepository categoryRepository;

    @InjectMocks
    private OfferedServiceService offeredServiceService;

    @BeforeEach
    void setUp() {
        // the samples of a profession are read without a studio
        lenient().when(studioService.getStudioForOwner(OWNER_ID))
            .thenReturn(new StudioResponse(STUDIO_ID, OWNER_ID, UUID.randomUUID(), "maria", "Maria", null, null, null, null, false, StudioTheme.FREYA));
    }

    @Test
    void addNewService_stripsTheTextsAndPutsTheServiceLast() {
        when(repository.findMaxSortOrder(STUDIO_ID)).thenReturn(4);
        when(repository.save(any(OfferedService.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OfferedServiceResponse response = offeredServiceService.addNewService(OWNER_ID,
            request("  Manicure  ", "   ", null));

        assertThat(response.name()).isEqualTo("Manicure");
        assertThat(response.description()).isNull();
        assertThat(response.sortOrder()).isEqualTo(5);
    }

    @Test
    void addNewService_whenTheCategoryIsNotTheStudios_savesNothing() {
        UUID categoryId = UUID.randomUUID();
        when(categoryRepository.findByIdAndStudioId(categoryId, STUDIO_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> offeredServiceService.addNewService(OWNER_ID, request("Manicure", null, categoryId)))
            .isInstanceOf(CategoryNotFoundException.class);

        verify(repository, never()).save(any());
    }

    @Test
    void removeService_whenTheServiceIsNotTheStudios_deletesNothing() {
        UUID serviceId = UUID.randomUUID();
        when(repository.findByIdAndStudioId(serviceId, STUDIO_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> offeredServiceService.removeService(OWNER_ID, serviceId))
            .isInstanceOf(OfferedServiceNotFoundException.class);

        verify(repository, never()).delete(any());
    }

    @Test
    void reorderServices_numbersThemFromOneAndSetsTheirCategories() {
        OfferedService first = service(1);
        OfferedService second = service(2);
        ServiceCategory category = category();
        when(repository.findAllByStudioIdOrderBySortOrder(STUDIO_ID)).thenReturn(List.of(first, second));
        when(categoryRepository.findAllByStudioIdOrderBySortOrder(STUDIO_ID)).thenReturn(List.of(category));

        offeredServiceService.reorderServices(OWNER_ID, order(
            new Position(second.getId(), category.getId()),
            new Position(first.getId(), null)));

        assertThat(second.getSortOrder()).isEqualTo(1);
        assertThat(second.getCategoryId()).isEqualTo(category.getId());
        assertThat(first.getSortOrder()).isEqualTo(2);
        assertThat(first.getCategoryId()).isNull();
    }

    @Test
    void reorderServices_whenAServiceIsUnknown_throwsNotFound() {
        when(repository.findAllByStudioIdOrderBySortOrder(STUDIO_ID)).thenReturn(List.of(service(1)));

        assertThatThrownBy(() -> offeredServiceService.reorderServices(OWNER_ID,
            order(new Position(UUID.randomUUID(), null))))
            .isInstanceOf(OfferedServiceNotFoundException.class);
    }

    @Test
    void reorderServices_whenAServiceIsRepeated_throwsListChanged() {
        OfferedService first = service(1);
        OfferedService second = service(2);
        when(repository.findAllByStudioIdOrderBySortOrder(STUDIO_ID)).thenReturn(List.of(first, second));

        assertThatThrownBy(() -> offeredServiceService.reorderServices(OWNER_ID,
            order(new Position(first.getId(), null), new Position(first.getId(), null))))
            .isInstanceOf(ServiceListChangedException.class);
    }

    @Test
    void getTemplates_returnsTheSamplesOfTheProfession() {
        UUID professionId = UUID.randomUUID();
        when(templateRepository.findAllByProfessionIdOrderBySortOrder(professionId))
            .thenReturn(List.of(new ServiceTemplate(professionId, "Manicure", 60, BigDecimal.TEN, 1)));

        List<ServiceTemplateResponse> templates = offeredServiceService.getTemplates(professionId);

        assertThat(templates).extracting(ServiceTemplateResponse::name).containsExactly("Manicure");
    }

    private static OfferServiceRequest request(String name, String description, UUID categoryId) {
        return new OfferServiceRequest(name, description, categoryId, 60, 0, new BigDecimal("25.00"));
    }

    private static ReorderServicesRequest order(Position... positions) {
        return new ReorderServicesRequest(List.of(positions));
    }

    private static OfferedService service(int sortOrder) {
        OfferedService service = new OfferedService(STUDIO_ID, "Manicure", 60, 0, BigDecimal.TEN, sortOrder);
        ReflectionTestUtils.setField(service, "id", UUID.randomUUID());
        return service;
    }

    private static ServiceCategory category() {
        ServiceCategory category = new ServiceCategory(STUDIO_ID, "Nails", 1);
        ReflectionTestUtils.setField(category, "id", UUID.randomUUID());
        return category;
    }
}
