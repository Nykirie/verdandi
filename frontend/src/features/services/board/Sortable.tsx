import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
    id: string;
    as: "li" | "section";
    data: { type: "service" | "category"; categoryId: string | null };
    label: string;
    disabled: boolean;
    className?: string;
    children: (handle: ReactNode) => ReactNode;
};

/** An item of a sortable list that can be dragged by mouse, finger or keyboard. */
export function Sortable({
    id,
    as: Tag,
    data,
    label,
    disabled,
    className = "",
    children,
}: Props) {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id, data, disabled });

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
