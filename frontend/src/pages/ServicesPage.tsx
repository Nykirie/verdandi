import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Navigate } from "react-router";
import { UnauthorizedError } from "../api/client";
import {
    createService,
    type OfferedService,
    removeService,
    reorderServices,
    servicesQuery,
    updateService,
} from "../api/services";
import { FieldError } from "../components/FieldError";
import { ServiceEditor } from "../components/ServiceEditor";
import { Sortable, SortableList } from "../components/Sortable";

const surfaceClass = "rounded-xl border border-base-300 bg-base-100";

const priceLabel = (price: number) =>
    price === 0 ? "Free" : `€${price.toFixed(2)}`;

/** Services by category, in the order they appear; the ones without a category come last. */
function groupByCategory(services: OfferedService[]) {
    const groups = new Map<string, OfferedService[]>();
    for (const service of services) {
        const category = service.category ?? "";
        groups.set(category, [...(groups.get(category) ?? []), service]);
    }
    return [...groups].sort(([a], [b]) => Number(!a) - Number(!b));
}

export function ServicesPage() {
    const { data: services, isPending, error } = useQuery(servicesQuery);
    // the id of the service being edited, or "new" while one is being added
    const [editing, setEditing] = useState<string | null>(null);
    const close = () => setEditing(null);
    // the id of the service waiting for the removal to be confirmed
    const [removing, setRemoving] = useState<string | null>(null);
    const [removeError, setRemoveError] = useState("");
    const queryClient = useQueryClient();
    const [orderError, setOrderError] = useState("");

    async function remove(id: string) {
        setRemoveError("");
        try {
            const response = await removeService(id);
            // 404 means it is already gone, so the list only needs refreshing
            if (!response.ok && response.status !== 404) {
                setRemoveError("Could not remove the service. Try again.");
                return;
            }
            await queryClient.invalidateQueries({
                queryKey: servicesQuery.queryKey,
            });
            setRemoving(null);
        } catch {
            setRemoveError("Cannot reach the server.");
        }
    }

    if (isPending) return <p>Loading…</p>;
    if (error instanceof UnauthorizedError)
        return <Navigate to="/login" replace />;
    if (error)
        return <p role="alert">Cannot load your services. Please try again.</p>;

    const row = (service: OfferedService, grip: ReactNode) =>
        editing === service.id ? (
            <div className="p-4">
                <ServiceEditor
                    title="Edit service"
                    defaultValues={service}
                    save={(values) => updateService(service.id, values)}
                    onClose={close}
                />
            </div>
        ) : removing === service.id ? (
            <div className="flex min-h-18 flex-wrap items-center justify-end gap-2 bg-error/10 px-4 py-3">
                <p className="mr-auto">
                    Remove <strong>{service.name}</strong>?
                </p>
                <button
                    type="button"
                    className="btn rounded-full btn-ghost btn-sm"
                    onClick={() => setRemoving(null)}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    className="btn rounded-full shadow-none btn-error btn-sm"
                    onClick={() => remove(service.id)}
                >
                    Remove
                </button>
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
                        onClick={() => setEditing(service.id)}
                    >
                        <Pencil size={16} strokeWidth={1.5} />
                    </button>
                    <button
                        type="button"
                        className="btn btn-square btn-ghost btn-sm hover:text-error"
                        aria-label={`Remove ${service.name}`}
                        onClick={() => setRemoving(service.id)}
                    >
                        <Trash2 size={16} strokeWidth={1.5} />
                    </button>
                </div>
            </div>
        );

    const groups = groupByCategory(services);
    const named = groups.filter(([category]) => category);

    async function saveOrder(ordered: OfferedService[]) {
        setOrderError("");
        // shown at once; the server's answer is fetched right after
        queryClient.setQueryData(servicesQuery.queryKey, ordered);
        try {
            const response = await reorderServices(ordered.map((s) => s.id));
            if (!response.ok) setOrderError("Could not save the new order.");
        } catch {
            setOrderError("Cannot reach the server.");
        }
        await queryClient.invalidateQueries({
            queryKey: servicesQuery.queryKey,
        });
    }

    function moveCategories(categories: string[]) {
        const byName = new Map(groups);
        const uncategorised = byName.get("") ?? [];
        saveOrder([
            ...categories.flatMap((c) => byName.get(c) ?? []),
            ...uncategorised,
        ]);
    }

    function moveServices(category: string, ids: string[]) {
        saveOrder(
            groups.flatMap(([name, items]) =>
                name === category
                    ? ids.flatMap((id) => items.filter((s) => s.id === id))
                    : items,
            ),
        );
    }

    return (
        <main className="w-full max-w-2xl">
            <div className="flex items-center justify-between">
                <h1>Services</h1>
                {editing !== "new" && (
                    <button
                        type="button"
                        className="btn h-10 rounded-full shadow-none btn-primary sm:h-9"
                        onClick={() => setEditing("new")}
                    >
                        <Plus size={18} /> Add a new service
                    </button>
                )}
            </div>

            {editing === "new" && (
                <div className={`mt-4 p-4 ${surfaceClass}`}>
                    <ServiceEditor
                        title="New service"
                        save={createService}
                        onClose={close}
                    />
                </div>
            )}

            {services.length === 0 && editing !== "new" && (
                <p className="mt-6 text-center opacity-70">
                    No services yet. Add your first one.
                </p>
            )}

            <FieldError
                message={removeError || orderError}
                className="mt-4 text-sm"
            />

            <SortableList ids={named.map(([c]) => c)} onMove={moveCategories}>
                {groups.map(([category, items]) => {
                    const section = (handle?: ReactNode) => (
                        <>
                            {(category || groups.length > 1) && (
                                <div className="mb-2 flex items-center gap-1 px-1">
                                    {handle}
                                    <h2 className="text-sm! opacity-70">
                                        {category || "Other"}
                                    </h2>
                                </div>
                            )}
                            <ul
                                className={`divide-y divide-base-300 overflow-hidden ${surfaceClass}`}
                            >
                                <SortableList
                                    ids={items.map((s) => s.id)}
                                    onMove={(ids) =>
                                        moveServices(category, ids)
                                    }
                                >
                                    {items.map((service) => (
                                        <Sortable
                                            key={service.id}
                                            id={service.id}
                                            as="li"
                                            label={`Move ${service.name}`}
                                            disabled={
                                                items.length < 2 ||
                                                editing === service.id
                                            }
                                        >
                                            {(grip) => row(service, grip)}
                                        </Sortable>
                                    ))}
                                </SortableList>
                            </ul>
                        </>
                    );
                    // the services without a category always stay last
                    return category ? (
                        <Sortable
                            key={category}
                            id={category}
                            as="section"
                            label={`Move category ${category}`}
                            disabled={named.length < 2}
                            className="mt-4"
                        >
                            {section}
                        </Sortable>
                    ) : (
                        <section key="" className="mt-4">
                            {section()}
                        </section>
                    );
                })}
            </SortableList>
        </main>
    );
}
