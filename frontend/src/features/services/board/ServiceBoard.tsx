import {
    DndContext,
    type DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
    categoriesQuery,
    type Category,
    reorderCategories,
} from "../../../api/categories";
import {
    type OfferedService,
    reorderServices,
    servicesQuery,
} from "../../../api/services";
import { type Group, groupServices, NO_CATEGORY } from "../serviceList";
import { CategoryHeader } from "../categories/CategoryHeader";
import { AddToCategory } from "./AddToCategory";
import { collisionDetection, movedServices } from "./dragging";
import { DroppableList } from "./DroppableList";
import { expectOk, useServerAction } from "../../../lib/useServerAction";
import { FieldError } from "../../../components/FieldError";
import { ServiceRow } from "./ServiceRow";
import { Sortable } from "./Sortable";

type Props = {
    categories: Category[];
    services: OfferedService[];
    reordering: boolean;
};

/** The services list, where categories and services can be rearranged by dragging. */
export function ServiceBoard({ categories, services, reordering }: Props) {
    const queryClient = useQueryClient();
    const { error, run } = useServerAction([
        servicesQuery.queryKey,
        categoriesQuery.queryKey,
    ]);
    const [dragging, setDragging] = useState(false);
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );
    const groups = groupServices(categories, services);

    function save(request: Promise<Response>) {
        run(() => expectOk(request, "Could not save the new order."));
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
        save(reorderCategories(ordered.map((c) => c.id)));
    }

    function moveService(
        id: string,
        overId: string,
        categoryId: string | null,
    ) {
        const ordered = movedServices(groups, id, overId, categoryId);
        if (!ordered) return;
        queryClient.setQueryData(servicesQuery.queryKey, ordered);
        save(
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
            <DroppableList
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
                        categoryHidden={category?.active === false}
                    />
                ))}
            </DroppableList>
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
                    // without categories there is one plain list; with them, "Other",
                    // which while reordering shows only if it can take something
                    const hidden =
                        items.length === 0 &&
                        (categories.length === 0 || (reordering && !dragging));
                    return hidden ? null : (
                        <section
                            key="other"
                            className="mt-4 rounded-xl border border-base-300 bg-base-100"
                        >
                            {categories.length > 0 && (
                                <h2 className="flex min-h-12 items-center rounded-t-xl border-b border-base-300 bg-base-200 px-4 text-base!">
                                    {NO_CATEGORY}
                                </h2>
                            )}
                            {list(group)}
                            {categories.length > 0 && !reordering && (
                                <AddToCategory category={null} />
                            )}
                        </section>
                    );
                })}
            </SortableContext>
        </DndContext>
    );
}
