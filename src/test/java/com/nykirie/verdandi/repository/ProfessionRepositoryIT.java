package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.AbstractPostgresTest;
import com.nykirie.verdandi.JpaAuditingTestConfig;
import com.nykirie.verdandi.entity.Profession;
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
class ProfessionRepositoryIT extends AbstractPostgresTest {

    @Autowired
    private ProfessionRepository professionRepository;

    @Test
    void findAllByActiveTrue_skipsHiddenProfessions() {
        String prefix = newPrefix();
        professionRepository.save(new Profession(prefix + "_SECOND", "Second"));
        professionRepository.save(new Profession(prefix + "_FIRST", "First"));
        Profession hidden = new Profession(prefix + "_HIDDEN", "Hidden");
        hidden.setActive(false);
        professionRepository.saveAndFlush(hidden);

        assertThat(professionRepository.findAllByActiveTrue())
            .extracting(Profession::getCode)
            .filteredOn(code -> code.startsWith(prefix))
            .containsExactlyInAnyOrder(prefix + "_FIRST", prefix + "_SECOND");
    }

    @Test
    void findByCode_whenCodeExists_returnsProfession() {
        String code = newPrefix() + "_NAILS";
        professionRepository.saveAndFlush(new Profession(code, "Nails"));

        assertThat(professionRepository.findByCode(code)).isPresent();
        assertThat(professionRepository.findByCode(code + "_X")).isEmpty();
    }

    @Test
    void save_whenCodeIsAlreadyTaken_throwsDataIntegrityViolation() {
        String code = newPrefix() + "_NAILS";
        professionRepository.saveAndFlush(new Profession(code, "Nails"));

        assertThatThrownBy(() -> professionRepository.saveAndFlush(new Profession(code, "Other")))
            .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void save_whenCodeHasLowercaseLetters_throwsDataIntegrityViolation() {
        assertThatThrownBy(() -> professionRepository.saveAndFlush(new Profession("nails", "Nails")))
            .isInstanceOf(DataIntegrityViolationException.class);
    }

    private static String newPrefix() {
        return "TEST_" + UUID.randomUUID().toString().replace("-", "").toUpperCase();
    }
}
