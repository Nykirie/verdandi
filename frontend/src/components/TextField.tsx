import { useId } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { FieldError } from "./FieldError";

/** A labelled input with its error right under it. */
export function TextField({
    label,
    error,
    required,
    ...input
}: UseFormRegisterReturn & {
    label: string;
    error?: string;
    required?: boolean;
}) {
    const errorId = useId();

    return (
        <div>
            <label className="block text-sm">
                <span
                    className={`mb-1 block ${required ? "required-mark" : ""}`}
                >
                    {label}
                </span>
                <input
                    className="input w-full border-base-300 aria-invalid:border-error"
                    required={required}
                    aria-invalid={!!error}
                    aria-describedby={error ? errorId : undefined}
                    {...input}
                />
            </label>
            <FieldError id={errorId} message={error} className="mt-1 text-sm" />
        </div>
    );
}
