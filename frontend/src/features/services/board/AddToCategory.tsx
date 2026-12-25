import { Plus } from "lucide-react";
import type { Category } from "../../../api/categories";
import { createService } from "../../../api/services";
import { useOpenForm } from "../openForm";
import { ServiceEditor } from "../editor/ServiceEditor";

/** A new service that starts in the category it was added from. */
export function AddToCategory({ category }: { category: Category }) {
    const form = useOpenForm(`add:${category.id}`);
    const open = form.isOpen;

    if (open) {
        return (
            <div className="overflow-hidden rounded-b-xl border-t border-l-4 border-base-300 border-l-primary">
                <ServiceEditor
                    title={`New service in ${category.name}`}
                    defaultValues={{ bufferMin: 0, categoryId: category.id }}
                    save={createService}
                    onClose={form.close}
                />
            </div>
        );
    }

    return (
        <button
            type="button"
            className="flex h-11 w-full cursor-pointer items-center gap-2 rounded-b-xl border-t border-base-300 px-4 text-sm text-primary hover:bg-base-200/50"
            onClick={form.open}
        >
            <Plus size={16} strokeWidth={1.5} />
            Add service
            <span className="sr-only">in {category.name}</span>
        </button>
    );
}
