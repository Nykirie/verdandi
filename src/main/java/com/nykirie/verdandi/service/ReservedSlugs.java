package com.nykirie.verdandi.service;

import java.util.Locale;
import java.util.Set;

public final class ReservedSlugs {
    private static final Set<String> RESERVED_SLUGS = Set.of(
        "app", "admin", "api", "login", "register", "forgot",
        "reset", "pricing", "help", "legal", "m", "webhooks");

    private ReservedSlugs() {
    }

    public static boolean isReserved(String slug) {
        return RESERVED_SLUGS.contains(slug.toLowerCase(Locale.ROOT));
    }
}
