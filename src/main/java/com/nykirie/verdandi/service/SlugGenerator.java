package com.nykirie.verdandi.service;

import com.nykirie.verdandi.exception.SlugIsReservedException;
import com.nykirie.verdandi.repository.StudioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class SlugGenerator {
    private static final String DEFAULT_SLUG = "studio";

    private final StudioRepository studioRepository;

    public String generateSlug(String name) {
        String base = Slugify.slugify(name);

        if (ReservedSlugs.isReserved(base)) {
            log.debug("Slug: {} is reserved", base);
            throw new SlugIsReservedException("This slug name is reserved and can't be used.");
        }

        if (base.isEmpty()) {
            base = DEFAULT_SLUG;
        }
        int number = 1;
        String candidate = base;
        while (studioRepository.existsBySlug(candidate)) {
            number++;
            candidate = base + "-" + number;

        }
        log.info("");
        return candidate;
    }
}
