import { Ellipsis } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Props = {
    name: string;
    active: boolean;
    onToggleVisibility: () => void;
    onRename: () => void;
    onRemove: () => void;
};

/** The actions of a category behind one button. */
export function CategoryMenu({
    name,
    active,
    onToggleVisibility,
    onRename,
    onRemove,
}: Props) {
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);

    // closes on a click elsewhere and on Escape
    useEffect(() => {
        if (!open) return;
        const onPointer = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div ref={root} className="relative">
            <button
                type="button"
                className="btn btn-square btn-ghost btn-sm"
                aria-label={`Actions for category ${name}`}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
            >
                <Ellipsis size={18} strokeWidth={1.5} />
            </button>
            {open && (
                <ul className="menu absolute right-0 z-20 w-44 rounded-xl border border-base-300 bg-base-100 p-1 shadow-md">
                    <li>
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false);
                                onToggleVisibility();
                            }}
                        >
                            {active ? "Hide from clients" : "Show to clients"}
                        </button>
                    </li>
                    <li>
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false);
                                onRename();
                            }}
                        >
                            Rename
                        </button>
                    </li>
                    <li>
                        <button
                            type="button"
                            className="text-error"
                            onClick={() => {
                                setOpen(false);
                                onRemove();
                            }}
                        >
                            Remove
                        </button>
                    </li>
                </ul>
            )}
        </div>
    );
}
