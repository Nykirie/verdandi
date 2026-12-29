package com.nykirie.verdandi.service;

import com.nykirie.verdandi.dto.OfferedServiceResponse;
import com.nykirie.verdandi.dto.ServiceCategoryResponse;
import com.nykirie.verdandi.dto.ServiceGroupResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PublicPageServiceTest {

    private static final UUID STUDIO_ID = UUID.randomUUID();
    private static final ServiceCategoryResponse NAILS = category("Nails");
    private static final ServiceCategoryResponse HAIR = category("Hair");

    @Mock
    private CategoryService categoryService;
    @Mock
    private OfferedServiceService offeredServiceService;

    @InjectMocks
    private PublicPageService publicPageService;

    @Test
    void getServiceGroups_keepsTheCategoryOrderAndPutsTheRestLast() {
        OfferedServiceResponse consultation = service("Consultation", null);
        OfferedServiceResponse haircut = service("Haircut", HAIR.id());
        OfferedServiceResponse manicure = service("Manicure", NAILS.id());
        givenStudio(List.of(NAILS, HAIR), List.of(consultation, haircut, manicure));

        List<ServiceGroupResponse> groups = publicPageService.getServiceGroups(STUDIO_ID);

        assertThat(groups).containsExactly(
            new ServiceGroupResponse("Nails", List.of(manicure)),
            new ServiceGroupResponse("Hair", List.of(haircut)),
            new ServiceGroupResponse("Other", List.of(consultation)));
    }

    @Test
    void getServiceGroups_leavesOutGroupsWithoutServices() {
        OfferedServiceResponse manicure = service("Manicure", NAILS.id());
        givenStudio(List.of(NAILS, HAIR), List.of(manicure));

        List<ServiceGroupResponse> groups = publicPageService.getServiceGroups(STUDIO_ID);

        assertThat(groups).containsExactly(new ServiceGroupResponse("Nails", List.of(manicure)));
    }

    @Test
    void getServiceGroups_leavesOutServicesOfACategoryThatIsNotVisible() {
        givenStudio(List.of(NAILS), List.of(service("Haircut", HAIR.id())));

        assertThat(publicPageService.getServiceGroups(STUDIO_ID)).isEmpty();
    }

    @Test
    void getServiceGroups_whenNothingIsInACategory_leavesTheGroupUnnamed() {
        OfferedServiceResponse consultation = service("Consultation", null);
        givenStudio(List.of(NAILS), List.of(consultation));

        List<ServiceGroupResponse> groups = publicPageService.getServiceGroups(STUDIO_ID);

        assertThat(groups).containsExactly(new ServiceGroupResponse("", List.of(consultation)));
    }

    private void givenStudio(List<ServiceCategoryResponse> categories, List<OfferedServiceResponse> services) {
        when(categoryService.getVisibleCategoriesForStudio(STUDIO_ID)).thenReturn(categories);
        when(offeredServiceService.getAllServicesForStudio(STUDIO_ID)).thenReturn(services);
    }

    private static ServiceCategoryResponse category(String name) {
        return new ServiceCategoryResponse(UUID.randomUUID(), name, true);
    }

    private static OfferedServiceResponse service(String name, UUID categoryId) {
        return new OfferedServiceResponse(UUID.randomUUID(), name, null, categoryId, 60, 0,
            new BigDecimal("25.00"), true, 1);
    }
}
