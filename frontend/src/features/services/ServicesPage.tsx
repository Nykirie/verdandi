import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router";
import { categoriesQuery, createCategory } from "../../api/categories";
import { UnauthorizedError } from "../../api/client";
import { professionsQuery } from "../../api/professions";
import { createService, servicesQuery } from "../../api/services";
import { studioQuery } from "../../api/studios";
import { CategoryForm } from "./categories/CategoryForm";
import { ServiceBoard } from "./board/ServiceBoard";
import { ServiceEditor } from "./editor/ServiceEditor";
import { StudioPreview } from "./StudioPreview";
import { OpenFormContext } from "./openForm";
import { serviceExample } from "./editor/serviceExamples";
import { LoadError, Loading } from "../../components/PageStatus";

export function ServicesPage() {
    const services = useQuery(servicesQuery);
    const categories = useQuery(categoriesQuery);
    const { data: studio } = useQuery(studioQuery);
    const { data: professions } = useQuery(professionsQuery);
    const [openForm, setOpenForm] = useState<string | null>(null);
    const close = () => setOpenForm(null);
    const closeKey = (key: string) =>
        setOpenForm((now) => (now === key ? null : now));
    const [reordering, setReordering] = useState(false);
    const [previewing, setPreviewing] = useState(true);
    const queryClient = useQueryClient();

    if (services.isPending || categories.isPending) return <Loading />;
    const error = services.error ?? categories.error;
    if (error instanceof UnauthorizedError)
        return <Navigate to="/login" replace />;
    if (!services.data || !categories.data)
        return <LoadError what="your services" />;

    const example = serviceExample(
        professions?.find((p) => p.professionId === studio?.professionId)?.code,
    );

    return (
        <OpenFormContext value={[openForm, setOpenForm]}>
            <main className="flex w-full max-w-7xl flex-col gap-8 lg:flex-row lg:items-start lg:gap-24 xl:gap-32">
                <div className="w-full max-w-2xl min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="mr-auto">Services</h1>
                        {reordering ? (
                            <button
                                type="button"
                                className="btn h-10 rounded-full shadow-none btn-primary sm:h-9"
                                onClick={() => setReordering(false)}
                            >
                                Done
                            </button>
                        ) : (
                            <>
                                {(categories.data.length > 1 ||
                                    services.data.length > 1) && (
                                    <button
                                        type="button"
                                        className="btn h-10 rounded-full btn-ghost sm:h-9"
                                        onClick={() => {
                                            close();
                                            setReordering(true);
                                        }}
                                    >
                                        Reorder
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="btn h-10 rounded-full shadow-none btn-primary sm:h-9"
                                    aria-expanded={openForm === "service"}
                                    onClick={() =>
                                        setOpenForm(
                                            openForm === "service"
                                                ? null
                                                : "service",
                                        )
                                    }
                                >
                                    <Plus size={18} />
                                    Add a new service
                                </button>
                            </>
                        )}
                    </div>

                    {openForm === "service" && (
                        <div className="mt-4 overflow-hidden rounded-xl border border-base-300">
                            <ServiceEditor
                                title="New service"
                                // with one category, a new service starts in it
                                defaultValues={
                                    categories.data.length === 1
                                        ? {
                                              bufferMin: 0,
                                              categoryId: categories.data[0].id,
                                          }
                                        : undefined
                                }
                                save={createService}
                                onClose={() => closeKey("service")}
                            />
                        </div>
                    )}

                    {services.data.length === 0 && openForm !== "service" && (
                        <p className="mt-6 text-center opacity-70">
                            No services yet. Add your first one.
                        </p>
                    )}

                    <ServiceBoard
                        categories={categories.data}
                        services={services.data}
                        reordering={reordering}
                    />

                    {!reordering && (
                        <div className="mt-4">
                            {openForm === "category" ? (
                                <CategoryForm
                                    placeholder={example.category}
                                    save={createCategory}
                                    onSaved={() =>
                                        queryClient.invalidateQueries({
                                            queryKey: categoriesQuery.queryKey,
                                        })
                                    }
                                    onClose={() => closeKey("category")}
                                />
                            ) : (
                                <button
                                    type="button"
                                    className="btn h-11 w-full rounded-xl border-dashed border-base-300 btn-ghost"
                                    onClick={() => setOpenForm("category")}
                                >
                                    <Plus size={16} strokeWidth={1.5} /> Add a
                                    category
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {studio && services.data.length > 0 && (
                    <StudioPreview
                        open={previewing}
                        onToggle={() => setPreviewing(!previewing)}
                        studio={studio}
                        categories={categories.data}
                        services={services.data}
                    />
                )}
            </main>
        </OpenFormContext>
    );
}
