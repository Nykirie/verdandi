import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
    type OfferedService,
    removeService,
    servicesQuery,
    setServiceVisibility,
    updateService,
} from "../api/services";
import { priceLabel } from "../lib/serviceList";
import { useOpenForm } from "../lib/openForm";
import { FieldError } from "./FieldError";
import { HiddenBadge } from "./HiddenBadge";
import { ServiceEditor } from "./ServiceEditor";
import { Sortable } from "./Sortable";

type Props = {
    service: OfferedService;
    categoryId: string | null;
    /** Rows are dragged while reordering and opened otherwise. */
    reordering: boolean;
    /** Its category is hidden, so clients do not see the service either. */
    categoryHidden: boolean;
};

/** One service of the list: shown, being edited or waiting to be removed. */
export function ServiceRow({
    service,
    categoryId,
    reordering,
    categoryHidden,
}: Props) {
    const [removing, setRemoving] = useState(false);
    const form = useOpenForm(`edit:${service.id}`);
    const [error, setError] = useState("");
    const queryClient = useQueryClient();

    const editing = form.isOpen && !reordering;

    async function toggleVisibility() {
        setError("");
        try {
            const response = await setServiceVisibility(
                service.id,
                !service.active,
            );
            if (!response.ok) setError("Could not save. Try again.");
            await queryClient.invalidateQueries({
                queryKey: servicesQuery.queryKey,
            });
        } catch {
            setError("Cannot reach the server.");
        }
    }

    async function remove() {
        setError("");
        try {
            const response = await removeService(service.id);
            // 404 means it is already gone, so the list only needs refreshing
            if (!response.ok && response.status !== 404) {
                setError("Could not remove the service. Try again.");
                return;
            }
            await queryClient.invalidateQueries({
                queryKey: servicesQuery.queryKey,
            });
        } catch {
            setError("Cannot reach the server.");
        }
    }

    return (
        <Sortable
            id={service.id}
            as="li"
            data={{ type: "service", categoryId }}
            label={`Move ${service.name}`}
            disabled={!reordering}
            // a brown edge marks the open service
            className={editing ? "border-l-4 border-primary" : ""}
        >
            {(grip) =>
                removing ? (
                    <div className="flex min-h-18 flex-wrap items-center justify-end gap-2 bg-error/10 px-4 py-3">
                        <p className="mr-auto">
                            Remove <strong>{service.name}</strong>?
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
                        <FieldError
                            message={error}
                            className="w-full text-sm"
                        />
                    </div>
                ) : (
                    // the row stays in place; a second click on it closes the form
                    <>
                        <div
                            className={`flex items-center gap-1 ${reordering ? "pl-2" : "transition-colors hover:bg-base-200/50"} ${editing ? "border-b border-base-300" : ""}`}
                        >
                            {grip}
                            <button
                                type="button"
                                className="flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 py-3 text-left focus-visible:-outline-offset-2 disabled:cursor-default"
                                disabled={reordering}
                                aria-expanded={editing}
                                onClick={() =>
                                    editing ? form.close() : form.open()
                                }
                            >
                                <span
                                    className={`min-w-0 flex-1 ${service.active && !categoryHidden ? "" : "opacity-50"}`}
                                >
                                    <span className="block font-semibold">
                                        {service.name}
                                    </span>
                                    <span className="line-clamp-2 text-sm opacity-70">
                                        {[
                                            `${service.durationMin} min`,
                                            service.bufferMin > 0 &&
                                                `+ ${service.bufferMin} min break`,
                                            service.description,
                                        ]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </span>
                                </span>
                                {!service.active && <HiddenBadge />}
                                <span
                                    className={`shrink-0 font-bold tabular-nums ${service.active && !categoryHidden ? "" : "opacity-50"}`}
                                >
                                    {priceLabel(service.price)}
                                </span>
                            </button>
                        </div>
                        {editing && (
                            <div>
                                <ServiceEditor
                                    title="Edit service"
                                    defaultValues={service}
                                    save={(values) =>
                                        updateService(service.id, values)
                                    }
                                    onClose={form.close}
                                    onRemove={() => {
                                        form.close();
                                        setRemoving(true);
                                    }}
                                >
                                    <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-semibold">
                                        Show to clients
                                        <input
                                            type="checkbox"
                                            className="toggle checked:border-primary checked:bg-primary checked:text-primary-content"
                                            checked={service.active}
                                            onChange={toggleVisibility}
                                        />
                                    </label>
                                    <FieldError
                                        message={error}
                                        className="w-full text-right text-sm"
                                    />
                                </ServiceEditor>
                            </div>
                        )}
                    </>
                )
            }
        </Sortable>
    );
}
