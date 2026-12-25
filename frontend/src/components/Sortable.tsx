import {
    closestCenter,
    DndContext,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { ReactNode } from "react";

type ListProps = {
    ids: string[];
    onMove: (ids: string[]) => void;
    children: ReactNode;
};

/** A vertical list whose Sortable children can be dragged by mouse, finger or keyboard. */
export function SortableList({ ids, onMove, children }: ListProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={({ active, over }) => {
                if (!over || active.id === over.id) return;
                const from = ids.indexOf(String(active.id));
                const to = ids.indexOf(String(over.id));
                onMove(arrayMove(ids, from, to));
            }}
        >
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                {children}
            </SortableContext>
        </DndContext>
    );
}

type ItemProps = {
    id: string;
    as: "li" | "section";
    label: string;
    disabled: boolean;
    className?: string;
    children: (handle: ReactNode) => ReactNode;
};

export function Sortable({
    id,
    as: Tag,
    label,
    disabled,
    className = "",
    children,
}: ItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id, disabled });

    // dragging only from the handle, so the page can still be scrolled with a finger
    const handle = !disabled && (
        <button
            ref={setActivatorNodeRef}
            type="button"
            className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-full opacity-40 hover:opacity-100 focus-visible:opacity-100 active:cursor-grabbing"
            aria-label={label}
            {...attributes}
            {...listeners}
        >
            <GripVertical size={16} strokeWidth={1.5} />
        </button>
    );

    return (
        <Tag
            ref={setNodeRef}
            style={{ transform: CSS.Translate.toString(transform), transition }}
            className={`${className} ${isDragging ? "relative z-10 bg-base-100 shadow-md" : ""}`}
        >
            {children(handle)}
        </Tag>
    );
}
