package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.JpaAuditingTestConfig;
import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.entity.Studio;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingTestConfig.class)
class StudioRepositoryIT extends AbstractPostgresTest {

    @Autowired
    private StudioRepository studioRepository;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private ProfessionRepository professionRepository;

    private Profession profession;

    @BeforeEach
    void createProfession() {
        String code = "TEST_" + UUID.randomUUID().toString().replace("-", "").toUpperCase();
        profession = professionRepository.saveAndFlush(new Profession(code, "Test"));
    }

    @Test
    void findAllByOwnerId_whenOwnerHasTwoStudios_returnsOnlyHisStudios() {
        UUID owner = createOwner();
        UUID otherOwner = createOwner();
        studioRepository.save(new Studio(owner, profession.getId(), "maria-nails", "Maria Nails"));
        studioRepository.save(new Studio(owner, profession.getId(), "maria-hair", "Maria Hair"));
        studioRepository.saveAndFlush(new Studio(otherOwner, profession.getId(), "ana-massage", "Ana Massage"));

        assertThat(studioRepository.findAllByOwnerId(owner))
            .extracting(Studio::getSlug)
            .containsExactlyInAnyOrder("maria-nails", "maria-hair");
    }

    @Test
    void existsBySlug_returnsTrueOnlyForExistingSlug() {
        studioRepository.saveAndFlush(new Studio(createOwner(), profession.getId(), "maria-nails", "Maria Nails"));

        assertThat(studioRepository.existsBySlug("maria-nails")).isTrue();
        assertThat(studioRepository.existsBySlug("other-studio")).isFalse();
    }

    @Test
    void save_whenSlugIsAlreadyTaken_throwsDataIntegrityViolation() {
        studioRepository.saveAndFlush(new Studio(createOwner(), profession.getId(), "maria-nails", "Maria Nails"));

        assertThatThrownBy(() -> studioRepository.saveAndFlush(
            new Studio(createOwner(), profession.getId(), "maria-nails", "Another Studio")))
            .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void save_whenSlugHasInvalidFormat_throwsDataIntegrityViolation() {
        assertThatThrownBy(() -> studioRepository.saveAndFlush(
            new Studio(createOwner(), profession.getId(), "Maria Nails", "Maria Nails")))
            .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void save_whenProfessionDoesNotExist_throwsDataIntegrityViolation() {
        assertThatThrownBy(() -> studioRepository.saveAndFlush(
            new Studio(createOwner(), UUID.randomUUID(), "maria-nails", "Maria Nails")))
            .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void deleteProfession_whenAStudioUsesIt_throwsDataIntegrityViolation() {
        studioRepository.saveAndFlush(new Studio(createOwner(), profession.getId(), "maria-nails", "Maria Nails"));

        assertThatThrownBy(() -> {
            professionRepository.delete(profession);
            professionRepository.flush();
        }).isInstanceOf(DataIntegrityViolationException.class);
    }

    private UUID createOwner() {
        String email = "owner-" + UUID.randomUUID() + "@example.com";
        return appUserRepository.saveAndFlush(new AppUser(email, "hash", Role.SPECIALIST)).getId();
    }
}
