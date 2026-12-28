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

    /** Slug from the studio name, e.g. "Мария Ногти" gives "maria-nogti". */
    public String generateSlug(String name) {
        String slug = Slugify.slugify(name);
        String base = slug.isEmpty() ? DEFAULT_SLUG : slug;
        if (ReservedSlugs.isReserved(base)) {
            log.debug("Slug: {} is reserved", base);
            throw new SlugIsReservedException("This slug name is reserved and can't be used.");
        }

        int number = 1;
        String candidate = base;
        while (studioRepository.existsBySlug(candidate)) {
            number++;
            candidate = base + "-" + number;
        }
        return candidate;
    }
}
