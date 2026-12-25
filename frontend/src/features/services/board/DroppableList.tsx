import { useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";

type Props = {
    categoryId: string | null;
    empty: boolean;
    reordering: boolean;
    children: ReactNode;
};

/** A category's services, which others can be dropped on. */
export function DroppableList({
    categoryId,
    empty,
    reordering,
    children,
}: Props) {
    const { setNodeRef, isOver } = useDroppable({
        id: `list:${categoryId ?? ""}`,
        data: { type: "list", categoryId },
    });

    return (
        <ul
            ref={setNodeRef}
            className={`divide-y divide-base-300 overflow-hidden ${categoryId ? "" : "first:rounded-t-xl"} ${categoryId && !reordering ? "" : "rounded-b-xl"} ${isOver ? "ring-2 ring-primary/40 ring-inset" : ""}`}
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
