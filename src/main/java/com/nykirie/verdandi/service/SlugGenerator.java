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
    /** "Other" says nothing about the work, so it adds nothing to a personal slug. */
    private static final String PROFESSION_WITHOUT_SUFFIX = "OTHER";

    private final StudioRepository studioRepository;

    /** Slug from the studio name, e.g. "Мария Ногти" gives "maria-nogti". */
    public String generateSlug(String name) {
        return uniqueSlug(Slugify.slugify(name), "");
    }

    /**
     * Slug from a person's own name plus the profession code, e.g. "maria-ivanova-nails".
     * The name is shortened first, so the profession always fits.
     */
    public String generatePersonalSlug(String name, String professionCode) {
        String suffix = suffixFor(professionCode);
        int maxNameLength = Math.max(1, Slugify.MAX_LENGTH - suffix.length());
        return uniqueSlug(Slugify.slugify(name, maxNameLength), suffix);
    }

    private static String suffixFor(String professionCode) {
        if (PROFESSION_WITHOUT_SUFFIX.equals(professionCode)) {
            return "";
        }
        return "-" + Slugify.slugify(professionCode);
    }

    private String uniqueSlug(String name, String suffix) {
        String base = name.isEmpty() ? DEFAULT_SLUG : name;
        if (ReservedSlugs.isReserved(base + suffix)) {
            log.debug("Slug: {} is reserved", base + suffix);
            throw new SlugIsReservedException("This slug name is reserved and can't be used.");
        }

        base = base + suffix;
        int number = 1;
        String candidate = base;
        while (studioRepository.existsBySlug(candidate)) {
            number++;
            candidate = base + "-" + number;
        }
        return candidate;
    }
}
