// prettier-ignore
// noinspection NonAsciiCharacters
const CYRILLIC: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i",
    й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s",
    т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sht",
    ъ: "a", ь: "y", ю: "yu", я: "ya",
};

// A rough preview of the address. The server builds the real slug
// (reserved words, numbers for duplicates), so this is only a hint.
export function previewSlug(name: string, suffix = ""): string {
    const latin = [...name.toLowerCase()]
        .map((char) => CYRILLIC[char] ?? char)
        .join("");
    const base = latin
        .normalize("NFD")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");
    if (!base) return "";
    return suffix ? `${base}-${suffix}` : base;
}
