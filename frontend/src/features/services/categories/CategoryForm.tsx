import { zodResolver } from "@hookform/resolvers/zod";
import type { KeyboardEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { type CategoryNameForm, categorySchema } from "../../../api/schemas";
import { FieldError } from "../../../components/FieldError";
import { useServerAction } from "../../../lib/useServerAction";

type Props = {
    initialName?: string;
    /** A name to suggest, shown as "e.g. …". */
    example?: string;
    save: (name: string) => Promise<Response>;
    onSaved: () => Promise<void>;
    onClose: () => void;
};

/** One line for naming a category, both a new one and an existing one. */
export function CategoryForm({
    initialName = "",
    example,
    save,
    onSaved,
    onClose,
}: Props) {
    const { error, run } = useServerAction();
    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<CategoryNameForm>({
        resolver: zodResolver(categorySchema),
        defaultValues: { name: initialName },
    });
    const name = useWatch({ control, name: "name" });

    // Tab on an empty box takes the example as the name
    function fillExample(event: KeyboardEvent) {
        if (event.key !== "Tab" || event.shiftKey || name || !example) return;
        event.preventDefault();
        setValue("name", example);
    }

    async function onSubmit(values: CategoryNameForm) {
        const saved = await run(async () => {
            const response = await save(values.name);
            if (!response.ok)
                return response.status === 409
                    ? "You already have a category with this name."
                    : "Could not save the category. Try again.";
            await onSaved();
        });
        if (saved) onClose();
    }

    return (
        <form className="w-full" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="flex flex-wrap items-center gap-2">
                <input
                    type="text"
                    aria-label="Category name"
                    maxLength={50}
                    placeholder={example && `e.g. ${example}`}
                    autoFocus
                    className="input h-10 min-w-0 flex-1 border-base-300 sm:h-9"
                    aria-invalid={!!errors.name}
                    onKeyDown={fillExample}
                    {...register("name")}
                />
                <button
                    type="button"
                    className="btn h-10 rounded-full btn-ghost sm:h-9"
                    onClick={onClose}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={!name.trim() || isSubmitting}
                    className="btn h-10 rounded-full shadow-none btn-primary sm:h-9"
                >
                    Save
                </button>
            </div>
            <FieldError
                message={errors.name?.message ?? error}
                className="mt-1 text-sm"
            />
        </form>
    );
}
