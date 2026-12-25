import { type FormEvent, useState } from "react";
import { FieldError } from "../../components/FieldError";

type Props = {
    initialName?: string;
    placeholder?: string;
    save: (name: string) => Promise<Response>;
    onSaved: () => Promise<void>;
    onClose: () => void;
};

/** One line for naming a category, both a new one and an existing one. */
export function CategoryForm({
    initialName = "",
    placeholder,
    save,
    onSaved,
    onClose,
}: Props) {
    const [name, setName] = useState(initialName);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setError("");
        setSaving(true);
        try {
            const response = await save(name.trim());
            if (response.ok) {
                await onSaved();
                onClose();
                return;
            }
            setError(
                response.status === 409
                    ? "You already have a category with this name."
                    : "Could not save the category. Try again.",
            );
        } catch {
            setError("Cannot reach the server.");
        }
        setSaving(false);
    }

    return (
        <form className="w-full" onSubmit={submit}>
            <div className="flex flex-wrap items-center gap-2">
                <input
                    type="text"
                    aria-label="Category name"
                    maxLength={50}
                    placeholder={placeholder}
                    autoFocus
                    className="input h-10 min-w-0 flex-1 border-base-300 sm:h-9"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                    disabled={!name.trim() || saving}
                    className="btn h-10 rounded-full shadow-none btn-primary sm:h-9"
                >
                    Save
                </button>
            </div>
            <FieldError message={error} className="mt-1 text-sm" />
        </form>
    );
}
