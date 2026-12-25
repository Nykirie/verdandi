import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import {
    categoriesQuery,
    type Category,
    removeCategory,
    renameCategory,
} from "../api/categories";
import { servicesQuery } from "../api/services";
import { CategoryForm } from "./CategoryForm";
import { FieldError } from "./FieldError";

type Props = {
    category: Category;
    handle: ReactNode;
};

/** The title of a category with its actions: move, rename and remove. */
export function CategoryHeader({ category, handle }: Props) {
    const [mode, setMode] = useState<"view" | "rename" | "remove">("view");
    const [error, setError] = useState("");
    const queryClient = useQueryClient();

    async function refresh() {
        await queryClient.invalidateQueries({
            queryKey: categoriesQuery.queryKey,
        });
    }

    async function remove() {
        setError("");
        try {
            const response = await removeCategory(category.id);
            if (!response.ok && response.status !== 404) {
                setError("Could not remove the category. Try again.");
                return;
            }
            // its services lose their category
            await queryClient.invalidateQueries({
                queryKey: servicesQuery.queryKey,
            });
            await refresh();
        } catch {
            setError("Cannot reach the server.");
        }
    }

    if (mode === "rename") {
        return (
            <div className="mb-2">
                <CategoryForm
                    initialName={category.name}
                    save={(name) => renameCategory(category.id, name)}
                    onSaved={refresh}
                    onClose={() => setMode("view")}
                />
            </div>
        );
    }

    if (mode === "remove") {
        return (
            <div className="mb-2 flex flex-wrap items-center justify-end gap-2 rounded-xl bg-error/10 px-3 py-2">
                <p className="mr-auto text-sm">
                    Remove <strong>{category.name}</strong>? Its services stay.
                </p>
                <button
                    type="button"
                    className="btn rounded-full btn-ghost btn-sm"
                    onClick={() => setMode("view")}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    className="btn rounded-full shadow-none btn-error btn-sm"
                    onClick={remove}
                >
                    Remove
                </button>
                <FieldError message={error} className="w-full text-sm" />
            </div>
        );
    }

    return (
        <div className="mb-1 flex items-center gap-1 px-1">
            {handle}
            <h2 className="mr-auto text-sm! opacity-70">{category.name}</h2>
            <button
                type="button"
                className="btn btn-square btn-ghost opacity-60 btn-sm"
                aria-label={`Rename category ${category.name}`}
                onClick={() => setMode("rename")}
            >
                <Pencil size={14} strokeWidth={1.5} />
            </button>
            <button
                type="button"
                className="btn btn-square btn-ghost opacity-60 btn-sm hover:text-error"
                aria-label={`Remove category ${category.name}`}
                onClick={() => setMode("remove")}
            >
                <Trash2 size={14} strokeWidth={1.5} />
            </button>
        </div>
    );
}
