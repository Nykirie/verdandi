import { useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { CategoryMenu } from "./CategoryMenu";
import {
    categoriesQuery,
    type Category,
    removeCategory,
    renameCategory,
    setCategoryVisibility,
} from "../api/categories";
import { servicesQuery } from "../api/services";
import { useOpenForm } from "../lib/openForm";
import { HiddenBadge } from "./HiddenBadge";
import { CategoryForm } from "./CategoryForm";
import { FieldError } from "./FieldError";

type Props = {
    category: Category;
    handle: ReactNode;
};

/** The title of a category with its actions: move, rename and remove. */
export function CategoryHeader({ category, handle }: Props) {
    const [removing, setRemoving] = useState(false);
    const form = useOpenForm(`rename:${category.id}`);
    const [error, setError] = useState("");
    const queryClient = useQueryClient();

    async function refresh() {
        await queryClient.invalidateQueries({
            queryKey: categoriesQuery.queryKey,
        });
    }

    async function toggleVisibility() {
        setError("");
        try {
            const response = await setCategoryVisibility(
                category.id,
                !category.active,
            );
            if (!response.ok) setError("Could not save. Try again.");
            await refresh();
        } catch {
            setError("Cannot reach the server.");
        }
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

    if (form.isOpen) {
        return (
            <div className="p-3">
                <CategoryForm
                    initialName={category.name}
                    save={(name) => renameCategory(category.id, name)}
                    onSaved={refresh}
                    onClose={form.close}
                />
            </div>
        );
    }

    if (removing) {
        return (
            <div className="flex flex-wrap items-center justify-end gap-2 rounded-t-xl bg-error/10 px-4 py-2">
                <p className="mr-auto text-sm">
                    Remove <strong>{category.name}</strong>? Its services will
                    have no category.
                </p>
                <button
                    type="button"
                    className="btn rounded-full btn-ghost btn-sm"
                    onClick={() => setRemoving(false)}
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
        <>
            <div className="flex min-h-12 items-center gap-1 rounded-t-xl bg-base-200 px-4">
                {handle}
                <h2
                    className={`mr-1 text-base! ${category.active ? "" : "opacity-50"}`}
                >
                    {category.name}
                </h2>
                {!category.active && <HiddenBadge />}
                <span className="mr-auto" />
                {!handle && (
                    <CategoryMenu
                        name={category.name}
                        active={category.active}
                        onToggleVisibility={toggleVisibility}
                        onRename={form.open}
                        onRemove={() => setRemoving(true)}
                    />
                )}
            </div>
            <FieldError message={error} className="px-4 py-1 text-sm" />
        </>
    );
}
