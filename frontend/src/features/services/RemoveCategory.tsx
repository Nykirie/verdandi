import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
    categoriesQuery,
    type Category,
    removeCategory,
} from "../../api/categories";
import { reorderServices, servicesQuery } from "../../api/services";
import { ConfirmDialog } from "../../components/ConfirmDialog";

type Props = {
    category: Category;
    onCancel: () => void;
};

/** Asks where a category's services go before the category is removed. */
export function RemoveCategory({ category, onCancel }: Props) {
    const { data: categories = [] } = useQuery(categoriesQuery);
    const { data: services = [] } = useQuery(servicesQuery);
    const others = categories.filter((c) => c.id !== category.id);
    const moving = services.filter((s) => s.categoryId === category.id);
    const [target, setTarget] = useState<string | null>(others[0]?.id ?? null);
    const [error, setError] = useState("");
    const queryClient = useQueryClient();

    // the server takes the whole list at once; the moved ones go to its end
    function move() {
        const staying = services.filter((s) => s.categoryId !== category.id);
        return reorderServices([
            ...staying.map((s) => ({
                serviceId: s.id,
                categoryId: s.categoryId ?? null,
            })),
            ...moving.map((s) => ({ serviceId: s.id, categoryId: target })),
        ]);
    }

    async function remove() {
        setError("");
        try {
            // first the services, so a failure leaves the category as it was
            if (moving.length > 0 && !(await move()).ok) {
                setError("Could not move the services. Try again.");
            } else {
                const response = await removeCategory(category.id);
                if (!response.ok && response.status !== 404)
                    setError("Could not remove the category. Try again.");
            }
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

    return (
        <ConfirmDialog
            title={`Remove ${category.name} category?`}
            error={error}
            onCancel={onCancel}
            onConfirm={remove}
        >
            {moving.length > 0 && (
                <fieldset>
                    <legend className="mb-2 text-sm">
                        Move{" "}
                        {moving.length === 1
                            ? "its service"
                            : `its ${moving.length} services`}{" "}
                        to:
                    </legend>
                    <div className="flex flex-wrap gap-1.5">
                        {[...others, { id: null, name: "No category" }].map(
                            (option) => (
                                <button
                                    key={option.id ?? "none"}
                                    type="button"
                                    className={`btn rounded-full btn-sm ${target === option.id ? "shadow-none btn-primary" : "border-base-300 bg-base-100"}`}
                                    aria-pressed={target === option.id}
                                    onClick={() => setTarget(option.id)}
                                >
                                    {option.name}
                                </button>
                            ),
                        )}
                    </div>
                </fieldset>
            )}
        </ConfirmDialog>
    );
}
