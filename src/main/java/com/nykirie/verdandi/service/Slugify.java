package com.nykirie.verdandi.service;

import java.text.Normalizer;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

public final class Slugify {
    /** The database allows 50 characters; the rest is room for a "-2", "-3" ... number. */
    static final int MAX_LENGTH = 45;
    private static final Pattern ACCENT_MARKS = Pattern.compile("\\p{M}");
    private static final Pattern NOT_ALLOWED = Pattern.compile("[^a-z0-9]+");
    private static final Pattern IA_AT_WORD_END = Pattern.compile("ия(?!\\p{L})");

    private static final Map<Character, String> CYRILLIC_TO_LATIN = Map.ofEntries(
        Map.entry('а', "a"), Map.entry('б', "b"), Map.entry('в', "v"), Map.entry('г', "g"),
        Map.entry('д', "d"), Map.entry('е', "e"), Map.entry('ж', "zh"), Map.entry('з', "z"),
        Map.entry('и', "i"), Map.entry('й', "y"), Map.entry('к', "k"), Map.entry('л', "l"),
        Map.entry('м', "m"), Map.entry('н', "n"), Map.entry('о', "o"), Map.entry('п', "p"),
        Map.entry('р', "r"), Map.entry('с', "s"), Map.entry('т', "t"), Map.entry('у', "u"),
        Map.entry('ф', "f"), Map.entry('х', "h"), Map.entry('ц', "ts"), Map.entry('ч', "ch"),
        Map.entry('ш', "sh"), Map.entry('щ', "sht"), Map.entry('ъ', "a"), Map.entry('ь', "y"),
        Map.entry('ю', "yu"), Map.entry('я', "ya")
    );

    private Slugify() {
    }

    public static String slugify(String name) {
        return slugify(name, MAX_LENGTH);
    }

    public static String slugify(String name, int maxLength) {
        String lowerCaseName = name.toLowerCase(Locale.ROOT);
        String slugged = transliterate(IA_AT_WORD_END.matcher(lowerCaseName).replaceAll("ia"));

        String plain = ACCENT_MARKS.matcher(Normalizer.normalize(slugged, Normalizer.Form.NFD)).replaceAll("");
        String dashed = NOT_ALLOWED.matcher(plain).replaceAll("-");
        String slug = trimDashes(dashed);

        return truncate(slug, maxLength);
    }

    private static String transliterate(String text) {
        StringBuilder latin = new StringBuilder();
        for (char c : text.toCharArray()) {
            latin.append(CYRILLIC_TO_LATIN.getOrDefault(c, String.valueOf(c)));
        }
        return latin.toString();
    }

    private static String truncate(String slug, int maxLength) {
        if (slug.length() <= maxLength) {
            return slug;
        }
        return trimDashes(slug.substring(0, maxLength));
    }

    private static String trimDashes(String text) {
        int start = 0;
        int end = text.length();
        while (start < end && text.charAt(start) == '-') {
            start++;
        }
        while (end > start && text.charAt(end - 1) == '-') {
            end--;
        }
        return text.substring(start, end);
    }
}
