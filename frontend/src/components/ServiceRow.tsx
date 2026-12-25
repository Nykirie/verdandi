import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import {
    type OfferedService,
    removeService,
    servicesQuery,
    updateService,
} from "../api/services";
import { FieldError } from "./FieldError";
import { ServiceEditor } from "./ServiceEditor";
import { Sortable } from "./Sortable";

const priceLabel = (price: number) =>
    price === 0 ? "Free" : `€${price.toFixed(2)}`;

type Props = {
    service: OfferedService;
    categoryId: string | null;
    movable: boolean;
};

/** One service of the list: shown, being edited or waiting to be removed. */
export function ServiceRow({ service, categoryId, movable }: Props) {
    const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
    const [error, setError] = useState("");
    const queryClient = useQueryClient();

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
            disabled={!movable || mode !== "view"}
        >
            {(grip) =>
                mode === "edit" ? (
                    <div className="p-4">
                        <ServiceEditor
                            title="Edit service"
                            defaultValues={service}
                            save={(values) => updateService(service.id, values)}
                            onClose={() => setMode("view")}
                        />
                    </div>
                ) : mode === "remove" ? (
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
                    <div className="group flex min-h-18 items-center gap-2 px-3 py-3 transition-colors hover:bg-base-200/40 sm:gap-3 sm:px-4">
                        {grip}
                        <p className="flex size-12 shrink-0 flex-col items-center justify-center rounded-full bg-primary/10 leading-none text-primary">
                            <span className="font-bold tabular-nums">
                                {service.durationMin}
                            </span>
                            <span className="text-[0.65rem]">min</span>
                        </p>
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold">{service.name}</p>
                            {service.description && (
                                <p className="line-clamp-2 text-sm whitespace-pre-line opacity-70">
                                    {service.description}
                                </p>
                            )}
                            {/* on a phone the price goes under the name, so the name has room */}
                            <p className="text-sm sm:hidden">
                                {priceLabel(service.price)}
                            </p>
                            {service.bufferMin > 0 && (
                                <p className="text-sm opacity-70">
                                    + {service.bufferMin} min break
                                </p>
                            )}
                        </div>
                        <p className="hidden font-bold tabular-nums sm:block">
                            {priceLabel(service.price)}
                        </p>
                        {/* quieter until the row is pointed at or focused; touch screens have no hover */}
                        <div className="flex transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 sm:opacity-60">
                            <button
                                type="button"
                                className="btn btn-square btn-ghost btn-sm"
                                aria-label={`Edit ${service.name}`}
                                onClick={() => setMode("edit")}
                            >
                                <Pencil size={16} strokeWidth={1.5} />
                            </button>
                            <button
                                type="button"
                                className="btn btn-square btn-ghost btn-sm hover:text-error"
                                aria-label={`Remove ${service.name}`}
                                onClick={() => setMode("remove")}
                            >
                                <Trash2 size={16} strokeWidth={1.5} />
                            </button>
                        </div>
                    </div>
                )
            }
        </Sortable>
    );
}
