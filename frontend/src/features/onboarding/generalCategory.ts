import { createCategory, getCategories } from "../../api/categories";

const NAMES: Record<string, string> = {
    NAILS: "Nails",
    HAIR: "Hair",
    BARBER: "Barber",
    BEAUTY: "Beauty",
    MASSAGE: "Massage",
    FITNESS: "Training",
};

/** The category a new studio starts with. */
export function generalCategoryName(professionCode?: string): string {
    return NAMES[professionCode ?? ""] ?? "Services";
}

/** Its id, adding it if the studio does not have it yet. Undefined when that fails. */
export async function generalCategoryId(
    name: string,
): Promise<string | undefined> {
    const existing = (await getCategories()).find((c) => c.name === name);
    if (existing) return existing.id;
    const response = await createCategory(name);
    return response.ok ? (await response.json()).id : undefined;
}
