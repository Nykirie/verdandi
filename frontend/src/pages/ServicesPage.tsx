import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router";
import { UnauthorizedError } from "../api/client";
import { createService, servicesQuery, updateService } from "../api/services";
import { ServiceEditor } from "../components/ServiceEditor";

const cardClass = "rounded-xl border border-base-300 bg-base-100 p-4";

export function ServicesPage() {
    const { data: services, isPending, error } = useQuery(servicesQuery);
    // the id of the service being edited, or "new" while one is being added
    const [editing, setEditing] = useState<string | null>(null);
    const close = () => setEditing(null);

    if (isPending) return <p>Loading…</p>;
    if (error instanceof UnauthorizedError)
        return <Navigate to="/login" replace />;
    if (error)
        return <p role="alert">Cannot load your services. Please try again.</p>;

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
                        <Plus size={18} /> Add service
                    </button>
                )}
            </div>

            {editing === "new" && (
                <div className={`mt-4 ${cardClass}`}>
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

            <ul className="mt-4 flex flex-col gap-2">
                {services.map((service) => (
                    <li key={service.id} className={cardClass}>
                        {editing === service.id ? (
                            <ServiceEditor
                                title="Edit service"
                                defaultValues={service}
                                save={(values) =>
                                    updateService(service.id, values)
                                }
                                onClose={close}
                            />
                        ) : (
                            <div className="flex items-center gap-3">
                                <div className="flex-1">
                                    <p className="font-semibold">
                                        {service.name}
                                    </p>
                                    <p className="text-sm opacity-70">
                                        {service.durationMin} min
                                        {service.bufferMin > 0 &&
                                            ` + ${service.bufferMin} min break`}
                                    </p>
                                </div>
                                <p className="font-semibold">
                                    €{service.price.toFixed(2)}
                                </p>
                                <button
                                    type="button"
                                    className="btn btn-square btn-ghost"
                                    aria-label={`Edit ${service.name}`}
                                    onClick={() => setEditing(service.id)}
                                >
                                    <Pencil size={18} />
                                </button>
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </main>
    );
}
