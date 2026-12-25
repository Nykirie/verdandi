import {
    closestCenter,
    type CollisionDetection,
    pointerWithin,
} from "@dnd-kit/core";
import type { OfferedService } from "../../../api/services";
import type { Group } from "../serviceList";

// a category can only land among categories, a service among services and their lists
export const collisionDetection: CollisionDetection = (args) => {
    const movingCategory = args.active.data.current?.type === "category";
    const droppableContainers = args.droppableContainers.filter(
        (c) => (c.data.current?.type === "category") === movingCategory,
    );
    const filtered = { ...args, droppableContainers };
    if (movingCategory || !args.pointerCoordinates)
        return closestCenter(filtered);

    const under = pointerWithin(filtered);
    const hits = under.length > 0 ? under : closestCenter(filtered);
    // a row is more precise than the list around it
    const row = hits.find((hit) => !String(hit.id).startsWith("list:"));
    return row ? [row] : hits;
};

/**
 * All services in their new order, after one is dropped on {@code overId} in the given category.
 * Undefined when the service or the category is not there.
 */
export function movedServices(
    groups: Group[],
    id: string,
    overId: string,
    categoryId: string | null,
): OfferedService[] | undefined {
    const next = groups.map((g) => ({ ...g, items: [...g.items] }));
    const from = next.find((g) => g.items.some((s) => s.id === id));
    const to = next.find((g) => (g.category?.id ?? null) === categoryId);
    if (!from || !to) return;
    // the position is read before the service is taken out, so moving down works too
    const overIndex = to.items.findIndex((s) => s.id === overId);
    const [moved] = from.items.splice(
        from.items.findIndex((s) => s.id === id),
        1,
    );
    to.items.splice(overIndex < 0 ? to.items.length : overIndex, 0, {
        ...moved,
        categoryId,
    });
    return next.flatMap((g) => g.items);
}
