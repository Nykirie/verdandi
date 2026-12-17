package com.nykirie.verdandi;

import com.nykirie.verdandi.config.AuditorAwareImpl;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.data.domain.AuditorAware;

/**
 * {@code @EnableJpaAuditing} looks the auditor up by the bean name {@code auditorAwareImpl}, but a
 * {@code @DataJpaTest} does not scan {@code @Component}s, and {@code @Import} would name the bean after its package.
 */
@TestConfiguration
public class JpaAuditingTestConfig {

    @Bean
    AuditorAware<String> auditorAwareImpl() {
        return new AuditorAwareImpl();
    }
}
