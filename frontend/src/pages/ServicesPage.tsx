import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FolderPlus, Plus } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router";
import { categoriesQuery, createCategory } from "../api/categories";
import { UnauthorizedError } from "../api/client";
import { professionsQuery } from "../api/professions";
import { createService, servicesQuery } from "../api/services";
import { studioQuery } from "../api/studios";
import { CategoryForm } from "../components/CategoryForm";
import { ServiceBoard } from "../components/ServiceBoard";
import { ServiceEditor } from "../components/ServiceEditor";
import { serviceExample } from "../lib/serviceExamples";

export function ServicesPage() {
    const services = useQuery(servicesQuery);
    const categories = useQuery(categoriesQuery);
    const { data: studio } = useQuery(studioQuery);
    const { data: professions } = useQuery(professionsQuery);
    const [adding, setAdding] = useState<"service" | "category" | null>(null);
    const close = () => setAdding(null);
    const queryClient = useQueryClient();

    if (services.isPending || categories.isPending) return <p>Loading…</p>;
    const error = services.error ?? categories.error;
    if (error instanceof UnauthorizedError)
        return <Navigate to="/login" replace />;
    if (!services.data || !categories.data)
        return <p role="alert">Cannot load your services. Please try again.</p>;

    const example = serviceExample(
        professions?.find((p) => p.professionId === studio?.professionId)?.code,
    );

    return (
        <main className="w-full max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
                <h1 className="mr-auto">Services</h1>
                {adding !== "category" && (
                    <button
                        type="button"
                        className="btn h-10 rounded-full btn-ghost sm:h-9"
                        onClick={() => setAdding("category")}
                    >
                        <FolderPlus size={18} strokeWidth={1.5} /> Add a
                        category
                    </button>
                )}
                {adding !== "service" && (
                    <button
                        type="button"
                        className="btn h-10 rounded-full shadow-none btn-primary sm:h-9"
                        onClick={() => setAdding("service")}
                    >
                        <Plus size={18} /> Add a new service
                    </button>
                )}
            </div>

            {adding === "service" && (
                <div className="mt-4 rounded-xl border border-base-300 bg-base-100 p-4">
                    <ServiceEditor
                        title="New service"
                        save={createService}
                        onClose={close}
                    />
                </div>
            )}

            {adding === "category" && (
                <div className="mt-4">
                    <CategoryForm
                        placeholder={example.category}
                        save={createCategory}
                        onSaved={() =>
                            queryClient.invalidateQueries({
                                queryKey: categoriesQuery.queryKey,
                            })
                        }
                        onClose={close}
                    />
                </div>
            )}

            {services.data.length === 0 && adding !== "service" && (
                <p className="mt-6 text-center opacity-70">
                    No services yet. Add your first one.
                </p>
            )}

            <ServiceBoard
                categories={categories.data}
                services={services.data}
            />
        </main>
    );
}
