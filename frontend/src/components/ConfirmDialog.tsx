import { type ReactNode, useId } from "react";
import { FieldError } from "./FieldError";

type Props = {
    title: ReactNode;
    error: string;
    onCancel: () => void;
    onConfirm: () => void;
    children?: ReactNode;
};

/** Asks before something is removed. It is open for as long as it is rendered. */
export function ConfirmDialog({
    title,
    error,
    onCancel,
    onConfirm,
    children,
}: Props) {
    const titleId = useId();

    return (
        <dialog
            className="modal"
            aria-labelledby={titleId}
            ref={(dialog) => {
                if (dialog && !dialog.open) dialog.showModal();
            }}
            // Escape closes the element itself, so the caller has to forget it
            onClose={onCancel}
        >
            <div className="modal-box flex max-w-md flex-col gap-4 rounded-2xl">
                <h2 id={titleId} className="text-lg! wrap-break-word">
                    {title}
                </h2>
                {children}
                <FieldError message={error} className="text-sm" />
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        className="btn rounded-full btn-ghost"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="btn rounded-full shadow-none btn-error"
                        onClick={onConfirm}
                    >
                        Remove
                    </button>
                </div>
            </div>
        </dialog>
    );
}
