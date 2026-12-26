package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.JpaAuditingTestConfig;
import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.OfferedService;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.entity.Studio;
import jakarta.validation.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingTestConfig.class)
class OfferedServiceRepositoryIT extends AbstractPostgresTest {

    @Autowired
    private OfferedServiceRepository offeredServiceRepository;

    @Autowired
    private StudioRepository studioRepository;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private ProfessionRepository professionRepository;

    @Autowired
    private TestEntityManager entityManager;

    private UUID studioId;
    private UUID otherStudioId;

    @BeforeEach
    void createStudios() {
        studioId = createStudio();
        otherStudioId = createStudio();
    }

    @Test
    void save_thenReload_keepsAllFields() {
        UUID id = offeredServiceRepository.saveAndFlush(service(studioId, "25.50", 1)).getId();
        entityManager.clear();

        OfferedService saved = offeredServiceRepository.findById(id).orElseThrow();

        assertThat(saved.getStudioId()).isEqualTo(studioId);
        assertThat(saved.getName()).isEqualTo("Haircut");
        assertThat(saved.getDurationMin()).isEqualTo(60);
        assertThat(saved.getBufferMin()).isZero();
        assertThat(saved.getPrice()).isEqualByComparingTo("25.50");
        assertThat(saved.getSortOrder()).isEqualTo(1);
        assertThat(saved.isActive()).isTrue();
        assertThat(saved.getCreateDate()).isNotNull();
    }

    @Test
    void findMaxSortOrder_whenStudioHasNoServices_returnsZero() {
        offeredServiceRepository.saveAndFlush(service(otherStudioId, "20.00", 5));

        assertThat(offeredServiceRepository.findMaxSortOrder(studioId)).isZero();
    }

    @Test
    void findMaxSortOrder_returnsHighestOrderOfThatStudioOnly() {
        offeredServiceRepository.save(service(studioId, "20.00", 1));
        offeredServiceRepository.save(service(studioId, "20.00", 3));
        offeredServiceRepository.saveAndFlush(service(otherStudioId, "20.00", 9));

        assertThat(offeredServiceRepository.findMaxSortOrder(studioId)).isEqualTo(3);
    }

    @Test
    void save_whenPriceIsNegative_isRejected() {
        assertThatThrownBy(() -> offeredServiceRepository.saveAndFlush(service(studioId, "-0.01", 1)))
            .isInstanceOf(ConstraintViolationException.class);
    }

    @Test
    void save_whenStudioDoesNotExist_throwsDataIntegrityViolation() {
        assertThatThrownBy(() -> offeredServiceRepository.saveAndFlush(service(UUID.randomUUID(), "20.00", 1)))
            .isInstanceOf(DataIntegrityViolationException.class);
    }

    private OfferedService service(UUID studio, String price, int sortOrder) {
        return new OfferedService(studio, "Haircut", 60, 0, new BigDecimal(price), sortOrder);
    }

    private UUID createStudio() {
        String unique = UUID.randomUUID().toString().replace("-", "");
        UUID owner = appUserRepository
            .saveAndFlush(new AppUser("owner-" + unique + "@example.com", "hash", Role.SPECIALIST))
            .getId();
        Profession profession = professionRepository
            .saveAndFlush(new Profession("TEST_" + unique.toUpperCase(), "Test"));
        return studioRepository
            .saveAndFlush(new Studio(owner, profession.getId(), "studio-" + unique, "Studio"))
            .getId();
    }
}
