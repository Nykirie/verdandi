import type { Category } from "../../api/categories";
import type { OfferedService } from "../../api/services";

export type Group = { category: Category | null; items: OfferedService[] };

/** What the services without a category are called, as on the public page. */
export const NO_CATEGORY = "Other";

/** Services by category; the ones without a category come last. */
export function groupServices(
    categories: Category[],
    services: OfferedService[],
): Group[] {
    const known = new Set(categories.map((c) => c.id));
    return [
        ...categories.map((category) => ({
            category,
            items: services.filter((s) => s.categoryId === category.id),
        })),
        {
            category: null,
            items: services.filter(
                (s) => !s.categoryId || !known.has(s.categoryId),
            ),
        },
    ];
}

export const priceLabel = (price: number) =>
    price === 0 ? "Free" : `€${price.toFixed(2)}`;
