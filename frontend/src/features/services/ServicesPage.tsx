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
import { OpenFormContext } from "./openForm";
import { serviceExample } from "./editor/serviceExamples";
import { LoadError, Loading } from "../../components/PageStatus";
import { StudioPreview } from "../../components/StudioPreview";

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

    // nothing at all yet: one card offers both ways to start
    const empty = services.data.length === 0 && categories.data.length === 0;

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
                                {/* with categories, each one has its own button */}
                                {categories.data.length === 0 && !empty && (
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
                                )}
                            </>
                        )}
                    </div>

                    {openForm === "service" && (
                        <div className="mt-4 overflow-hidden rounded-xl border border-base-300">
                            <ServiceEditor
                                title="New service"
                                save={createService}
                                onClose={() => closeKey("service")}
                            />
                        </div>
                    )}

                    {empty && openForm === null && (
                        <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border border-base-300 bg-base-100 px-5 py-8 text-center">
                            <p className="font-semibold">What do you offer?</p>
                            <p className="text-sm opacity-70">
                                Add your first service. Clients will see it on
                                your page.
                            </p>
                            <button
                                type="button"
                                className="btn mt-3 h-11 rounded-full px-6 shadow-none btn-primary"
                                onClick={() => setOpenForm("service")}
                            >
                                <Plus size={18} />
                                Add a service
                            </button>
                            <p className="mt-2 text-sm opacity-70">
                                Many services?{" "}
                                <button
                                    type="button"
                                    className="cursor-pointer font-semibold text-primary underline"
                                    onClick={() => setOpenForm("category")}
                                >
                                    Group them in categories
                                </button>
                            </p>
                        </div>
                    )}

                    <ServiceBoard
                        categories={categories.data}
                        services={services.data}
                        reordering={reordering}
                    />

                    {!reordering && (!empty || openForm === "category") && (
                        <div className="mt-4">
                            {/* titled, so it is not mistaken for adding a service */}
                            {openForm === "category" ? (
                                <div className="rounded-xl border border-base-300 bg-base-100 p-4">
                                    <p className="mb-2 text-lg font-bold">
                                        New category
                                    </p>
                                    <CategoryForm
                                        example={example.category}
                                        save={createCategory}
                                        onSaved={() =>
                                            queryClient.invalidateQueries({
                                                queryKey:
                                                    categoriesQuery.queryKey,
                                            })
                                        }
                                        onClose={() => closeKey("category")}
                                    />
                                </div>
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

                {studio && (
                    <StudioPreview
                        studio={studio}
                        // the data itself, so reading the same again reloads nothing
                        version={JSON.stringify([
                            studio.theme,
                            categories.data,
                            services.data,
                        ])}
                    />
                )}
            </main>
        </OpenFormContext>
    );
}
