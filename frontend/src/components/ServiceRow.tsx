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
import { FieldError } from "./FieldError";
import { ServiceEditor } from "./ServiceEditor";
import { Sortable } from "./Sortable";

type Props = {
    service: OfferedService;
    categoryId: string | null;
    /** Rows are dragged while reordering and opened otherwise. */
    reordering: boolean;
};

/** One service of the list: shown, being edited or waiting to be removed. */
export function ServiceRow({ service, categoryId, reordering }: Props) {
    const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
    const [error, setError] = useState("");
    const queryClient = useQueryClient();

    const editing = mode === "edit" && !reordering;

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
        >
            {(grip) =>
                mode === "remove" ? (
                    <div className="flex min-h-18 flex-wrap items-center justify-end gap-2 bg-error/10 px-4 py-3">
                        <p className="mr-auto">
                            Remove <strong>{service.name}</strong>?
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
                        <FieldError
                            message={error}
                            className="w-full text-sm"
                        />
                    </div>
                ) : (
                    // the row stays in place; a second click on it closes the form
                    <>
                        <div
                            className={`flex items-center gap-1 px-2 ${editing ? "bg-base-200" : ""}`}
                        >
                            {grip}
                            <button
                                type="button"
                                className="flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors enabled:hover:bg-base-200/50 disabled:cursor-default"
                                disabled={reordering}
                                aria-expanded={editing}
                                onClick={() =>
                                    setMode(editing ? "view" : "edit")
                                }
                            >
                                <span
                                    className={`min-w-0 flex-1 ${service.active ? "" : "opacity-50"}`}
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
                                {!service.active && (
                                    <span className="badge badge-ghost badge-sm">
                                        Hidden
                                    </span>
                                )}
                                <span className="shrink-0 font-bold tabular-nums">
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
                                    onClose={() => setMode("view")}
                                    onRemove={() => setMode("remove")}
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
