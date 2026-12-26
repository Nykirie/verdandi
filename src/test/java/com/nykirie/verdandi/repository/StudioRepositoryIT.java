package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.JpaAuditingTestConfig;
import com.nykirie.verdandi.entity.AppUser;
import com.nykirie.verdandi.entity.Profession;
import com.nykirie.verdandi.entity.Role;
import com.nykirie.verdandi.entity.Studio;
import jakarta.persistence.EntityManager;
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

    @Autowired
    private EntityManager entityManager;

    private Profession profession;

    @BeforeEach
    void createProfession() {
        String code = "TEST_" + UUID.randomUUID().toString().replace("-", "").toUpperCase();
        profession = professionRepository.saveAndFlush(new Profession(code, "Test"));
    }

    @Test
    void save_keepsTheContacts() {
        UUID owner = createOwner();
        Studio studio = new Studio(owner, profession.getId(), "maria-nails", "Maria Nails");
        studio.setSpecialistName("Мария Петрова");
        studio.setPhone("+359888123456");
        studio.setAddress("ул. Шипка 1, София");
        studio.setComesToClient(true);
        studio.setInstagram("maria.nails");

        Studio saved = saveAndReload(studio);

        assertThat(saved.getSpecialistName()).isEqualTo("Мария Петрова");
        assertThat(saved.getPhone()).isEqualTo("+359888123456");
        assertThat(saved.getAddress()).isEqualTo("ул. Шипка 1, София");
        assertThat(saved.isComesToClient()).isTrue();
        assertThat(saved.getInstagram()).isEqualTo("maria.nails");
    }

    @Test
    void save_withoutContacts_leavesThemEmpty() {
        Studio saved = saveAndReload(new Studio(createOwner(), profession.getId(), "maria-nails", "Maria Nails"));

        assertThat(saved.getSpecialistName()).isNull();
        assertThat(saved.getPhone()).isNull();
        assertThat(saved.getAddress()).isNull();
        assertThat(saved.isComesToClient()).isFalse();
        assertThat(saved.getInstagram()).isNull();
    }

    @Test
    void findByOwnerId_returnsOnlyTheStudioOfThatOwner() {
        UUID owner = createOwner();
        studioRepository.save(new Studio(owner, profession.getId(), "maria-nails", "Maria Nails"));
        studioRepository.saveAndFlush(new Studio(createOwner(), profession.getId(), "ana-massage", "Ana Massage"));

        assertThat(studioRepository.findByOwnerId(owner))
            .map(Studio::getSlug)
            .contains("maria-nails");
    }

    @Test
    void findByOwnerId_whenOwnerHasNoStudio_returnsEmpty() {
        assertThat(studioRepository.findByOwnerId(createOwner())).isEmpty();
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

    /**
     * Reads the row again from the database, not the object still held in memory.
     */
    private Studio saveAndReload(Studio studio) {
        UUID id = studioRepository.saveAndFlush(studio).getId();
        entityManager.clear();
        return studioRepository.findById(id).orElseThrow();
    }

    private UUID createOwner() {
        String email = "owner-" + UUID.randomUUID() + "@example.com";
        return appUserRepository.saveAndFlush(new AppUser(email, "hash", Role.SPECIALIST)).getId();
    }
}
