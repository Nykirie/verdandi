import {
    closestCenter,
    type CollisionDetection,
    DndContext,
    type DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    pointerWithin,
    useDroppable,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import {
    categoriesQuery,
    type Category,
    reorderCategories,
} from "../api/categories";
import {
    createService,
    type OfferedService,
    reorderServices,
    servicesQuery,
} from "../api/services";
import { type Group, groupServices } from "../lib/serviceList";
import { CategoryHeader } from "./CategoryHeader";
import { ServiceEditor } from "./ServiceEditor";
import { FieldError } from "./FieldError";
import { ServiceRow } from "./ServiceRow";
import { Sortable } from "./Sortable";

// a category can only land among categories, a service among services and their lists
const collisionDetection: CollisionDetection = (args) => {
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

type ListProps = {
    categoryId: string | null;
    empty: boolean;
    reordering: boolean;
    children: ReactNode;
};

function ServiceList({ categoryId, empty, reordering, children }: ListProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: `list:${categoryId ?? ""}`,
        data: { type: "list", categoryId },
    });

    return (
        <ul
            ref={setNodeRef}
            className={`divide-y divide-base-300 overflow-hidden rounded-b-xl ${isOver ? "ring-2 ring-primary/40 ring-inset" : ""}`}
        >
            {empty && reordering ? (
                <li className="px-4 py-4 text-center text-sm opacity-70">
                    Drag a service here
                </li>
            ) : (
                children
            )}
        </ul>
    );
}

/** A new service that starts in the category it was added from. */
function AddToCategory({ category }: { category: Category }) {
    const [open, setOpen] = useState(false);

    // the button stays, so a second click closes the form
    return (
        <>
            <button
                type="button"
                className={`flex h-11 w-full cursor-pointer items-center gap-2 border-t border-base-300 px-4 text-sm text-primary hover:bg-base-200/50 ${open ? "bg-base-200" : "rounded-b-xl"}`}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
            >
                <Plus
                    size={16}
                    strokeWidth={1.5}
                    className={open ? "rotate-45" : ""}
                />
                {open ? "Close" : "Add service"}
                <span className="sr-only">in {category.name}</span>
            </button>
            {open && (
                <div className="overflow-hidden rounded-b-xl">
                    <ServiceEditor
                        title={`New service in ${category.name}`}
                        defaultValues={{
                            bufferMin: 0,
                            categoryId: category.id,
                        }}
                        save={createService}
                        onClose={() => setOpen(false)}
                    />
                </div>
            )}
        </>
    );
}

type Props = {
    categories: Category[];
    services: OfferedService[];
    reordering: boolean;
};

/** The services list, where categories and services can be rearranged by dragging. */
export function ServiceBoard({ categories, services, reordering }: Props) {
    const queryClient = useQueryClient();
    const [error, setError] = useState("");
    const [dragging, setDragging] = useState(false);
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );
    const groups = groupServices(categories, services);

    async function save(request: () => Promise<Response>) {
        setError("");
        try {
            const response = await request();
            if (!response.ok) setError("Could not save the new order.");
        } catch {
            setError("Cannot reach the server.");
        }
        await queryClient.invalidateQueries({
            queryKey: servicesQuery.queryKey,
        });
        await queryClient.invalidateQueries({
            queryKey: categoriesQuery.queryKey,
        });
    }

    function moveCategory(id: string, overId: string) {
        const ids = categories.map((c) => c.id);
        const ordered = arrayMove(
            categories,
            ids.indexOf(id),
            ids.indexOf(overId),
        );
        // shown at once; the server's answer is fetched right after
        queryClient.setQueryData(categoriesQuery.queryKey, ordered);
        save(() => reorderCategories(ordered.map((c) => c.id)));
    }

    function moveService(
        id: string,
        overId: string,
        categoryId: string | null,
    ) {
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
        const ordered = next.flatMap((g) => g.items);
        queryClient.setQueryData(servicesQuery.queryKey, ordered);
        save(() =>
            reorderServices(
                ordered.map((s) => ({
                    serviceId: s.id,
                    categoryId: s.categoryId ?? null,
                })),
            ),
        );
    }

    function onDragEnd({ active, over }: DragEndEvent) {
        setDragging(false);
        if (!over || active.id === over.id) return;
        if (active.data.current?.type === "category") {
            moveCategory(String(active.id), String(over.id));
        } else {
            moveService(
                String(active.id),
                String(over.id),
                over.data.current?.categoryId ?? null,
            );
        }
    }

    const list = ({ category, items }: Group) => (
        <SortableContext
            items={items.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
        >
            <ServiceList
                categoryId={category?.id ?? null}
                empty={items.length === 0}
                reordering={reordering}
            >
                {items.map((service) => (
                    <ServiceRow
                        key={service.id}
                        service={service}
                        categoryId={category?.id ?? null}
                        reordering={reordering}
                    />
                ))}
            </ServiceList>
        </SortableContext>
    );

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            onDragStart={({ active }) =>
                setDragging(active.data.current?.type === "service")
            }
            onDragCancel={() => setDragging(false)}
            onDragEnd={onDragEnd}
        >
            <FieldError message={error} className="mt-4 text-sm" />

            <SortableContext
                items={categories.map((c) => c.id)}
                strategy={verticalListSortingStrategy}
            >
                {groups.map((group) => {
                    const { category, items } = group;
                    if (category) {
                        return (
                            <Sortable
                                key={category.id}
                                id={category.id}
                                as="section"
                                data={{
                                    type: "category",
                                    categoryId: category.id,
                                }}
                                label={`Move category ${category.name}`}
                                disabled={!reordering}
                                className="mt-4 rounded-xl border border-base-300 bg-base-100"
                            >
                                {(handle) => (
                                    <>
                                        <CategoryHeader
                                            category={category}
                                            handle={handle}
                                        />
                                        <div
                                            className={
                                                items.length > 0 || reordering
                                                    ? "border-t border-base-300"
                                                    : ""
                                            }
                                        >
                                            {list(group)}
                                        </div>
                                        {!reordering && (
                                            <AddToCategory
                                                category={category}
                                            />
                                        )}
                                    </>
                                )}
                            </Sortable>
                        );
                    }
                    // without categories there is one plain list; with them, "Other"
                    // shows when it has services or one is being dragged
                    const hidden =
                        items.length === 0 &&
                        (categories.length === 0 || !dragging);
                    return hidden ? null : (
                        <section
                            key="other"
                            className="mt-4 rounded-xl border border-base-300 bg-base-100"
                        >
                            {categories.length > 0 && (
                                <h2 className="flex min-h-12 items-center rounded-t-xl border-b border-base-300 bg-base-200 px-4 text-base!">
                                    No category
                                </h2>
                            )}
                            {list(group)}
                        </section>
                    );
                })}
            </SortableContext>
        </DndContext>
    );
}
