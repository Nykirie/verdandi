import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Navigate, useNavigate } from "react-router";
import {
    SampleServicesForm,
    sampleServicesSchema,
    ServiceForm,
} from "../../api/schemas";
import {
    createService,
    getServiceTemplates,
    OfferedService,
    servicesQuery,
    ServiceTemplate,
    setServiceVisibility,
    updateService,
} from "../../api/services";
import { FieldError } from "../../components/FieldError";
import { Loading } from "../../components/PageStatus";
import { useServerAction } from "../../lib/useServerAction";
import { categoriesQuery } from "../../api/categories";
import { professionsQuery } from "../../api/professions";
import { studioQuery } from "../../api/studios";
import { generalCategoryId, generalCategoryName } from "./generalCategory";

const boxClass = "input h-10 w-full border-base-300";
// the unit inside the box replaces the browser's up and down arrows
const numberClass =
    "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

const numberFields = [
    { name: "durationMin", label: "Duration", unit: "min" },
    { name: "price", label: "Price", unit: "€" },
] as const;

/** Step 2 of onboarding: the specialist picks from the sample services of the profession. */
export function SampleServicesPage() {
    const templates = useQuery({
        queryKey: ["service-templates"],
        queryFn: getServiceTemplates,
    });
    const services = useQuery(servicesQuery);
    const studio = useQuery(studioQuery);
    const professions = useQuery(professionsQuery);

    if (
        templates.isPending ||
        services.isPending ||
        studio.isPending ||
        professions.isPending
    )
        return <Loading />;
    // the step is optional, so a failure here must not keep anyone out of the dashboard
    if (templates.isError || services.isError)
        return <Navigate to="/" replace />;

    return (
        <TemplatePicker
            templates={templates.data}
            services={services.data}
            categoryName={generalCategoryName(
                professions.data?.find(
                    (p) => p.professionId === studio.data?.professionId,
                )?.code,
            )}
        />
    );
}

function TemplatePicker({
    templates,
    services,
    categoryName,
}: {
    templates: ServiceTemplate[];
    services: OfferedService[];
    categoryName: string;
}) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { error: formError, run } = useServerAction();
    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<SampleServicesForm>({
        resolver: zodResolver(sampleServicesSchema),
        defaultValues: { services: toRows(templates, services) },
    });
    const { fields, append, remove } = useFieldArray({
        control,
        name: "services",
    });
    const rows = useWatch({ control, name: "services" });
    const count = rows.filter((row) => row.selected).length;

    // nothing to suggest
    if (templates.length === 0)
        return <Navigate to="/onboarding/contacts" replace />;

    const isReturning = services.length > 0;

    async function onSubmit(values: SampleServicesForm) {
        await run(async () => {
            let categoryId: string | undefined;
            // one by one, so the services keep the order they are shown in
            for (const [index, row] of values.services.entries()) {
                const { selected, serviceId, ...service } = row;
                const saved = services.find((s) => s.id === serviceId);
                if (saved) {
                    if (!(await saveChanges(saved, service, selected)))
                        return "Some changes were not saved. Try again.";
                } else if (selected) {
                    categoryId ??= await generalCategoryId(categoryName);
                    if (!categoryId)
                        return "Could not add your services. Try again.";
                    const response = await createService({
                        ...service,
                        categoryId,
                    });
                    if (!response.ok)
                        return "Some services were not saved. Try again.";
                    // a retry must not save this one twice
                    setValue(`services.${index}.selected`, false);
                }
            }
            for (const { queryKey } of [servicesQuery, categoriesQuery]) {
                await queryClient.invalidateQueries({ queryKey });
            }
            navigate("/onboarding/contacts", { replace: true });
        });
    }

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-10">
            <p className="brand text-center text-primary">Verdandi</p>

            <div className="mt-6 rounded-xl border border-base-300 bg-base-100 p-4 sm:p-6">
                <p className="text-center text-xs font-semibold tracking-wide uppercase opacity-60">
                    Step 2 of 3
                </p>
                <h1 className="mt-1 text-center">Your services</h1>
                <p className="mt-2 text-center text-sm opacity-70">
                    Keep what you offer and adjust time and price. You can
                    change everything and add more later. They start in the “
                    {categoryName}” category.
                </p>

                <form
                    className="mt-6 flex flex-col gap-3"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    {fields.map((field, index) => (
                        <fieldset
                            key={field.id}
                            className="rounded-xl border border-base-300 p-3"
                        >
                            <label className="flex cursor-pointer items-center gap-3 font-semibold">
                                <input
                                    type="checkbox"
                                    className="checkbox checkbox-sm checkbox-primary"
                                    {...register(`services.${index}.selected`)}
                                />
                                {index < templates.length ? (
                                    templates[index].name
                                ) : (
                                    <input
                                        type="text"
                                        aria-label="Service name"
                                        placeholder="Service name"
                                        className="input h-10 flex-1 border-base-300"
                                        {...register(`services.${index}.name`)}
                                    />
                                )}
                            </label>
                            {/* only an own service has a name to get wrong */}
                            <FieldError
                                message={
                                    errors.services?.[index]?.name?.message
                                }
                                className="mt-1 text-sm"
                            />
                            <div className="mt-3 grid grid-cols-2 gap-3">
                                {numberFields.map(({ name, label, unit }) => (
                                    <label key={name} className="block text-sm">
                                        <span className="mb-1 block">
                                            {label}
                                        </span>
                                        <span className={boxClass}>
                                            <input
                                                type="number"
                                                inputMode="decimal"
                                                className={numberClass}
                                                placeholder={
                                                    name === "price"
                                                        ? "0"
                                                        : undefined
                                                }
                                                aria-invalid={
                                                    !!errors.services?.[
                                                        index
                                                    ]?.[name]
                                                }
                                                {...register(
                                                    `services.${index}.${name}`,
                                                    name === "price"
                                                        ? { setValueAs: Number }
                                                        : {
                                                              valueAsNumber: true,
                                                          },
                                                )}
                                            />
                                            <span className="opacity-60">
                                                {unit}
                                            </span>
                                        </span>
                                        <FieldError
                                            message={
                                                errors.services?.[index]?.[name]
                                                    ?.message
                                            }
                                            className="mt-1"
                                        />
                                    </label>
                                ))}
                            </div>
                            {index >= templates.length &&
                                !rows[index]?.serviceId && (
                                    <button
                                        type="button"
                                        className="btn mt-2 rounded-full btn-ghost text-error btn-sm"
                                        onClick={() => remove(index)}
                                    >
                                        Remove
                                    </button>
                                )}
                        </fieldset>
                    ))}
                    <button
                        type="button"
                        className="btn rounded-full btn-ghost text-primary"
                        onClick={() =>
                            append({
                                name: "",
                                durationMin: 60,
                                bufferMin: 0,
                                selected: true,
                            } as SampleServicesForm["services"][number])
                        }
                    >
                        + Add more
                    </button>
                    <FieldError message={formError} className="text-sm" />

                    <button
                        type="submit"
                        className="btn mt-2 h-11 w-full rounded-full shadow-none btn-primary"
                        disabled={(!isReturning && count === 0) || isSubmitting}
                    >
                        {isSubmitting
                            ? "Saving…"
                            : isReturning
                              ? "Save and continue"
                              : `Add ${count} ${count === 1 ? "service" : "services"}`}
                    </button>
                    <button
                        type="button"
                        className="btn h-11 w-full rounded-full btn-ghost"
                        disabled={isSubmitting}
                        onClick={() =>
                            navigate("/onboarding/contacts", { replace: true })
                        }
                    >
                        Skip for now
                    </button>
                </form>
            </div>
        </main>
    );
}

/** The samples with what was saved before, followed by the specialist's own services. */
function toRows(
    templates: ServiceTemplate[],
    services: OfferedService[],
): SampleServicesForm["services"] {
    const toRow = ({ id, active, ...service }: OfferedService) => ({
        ...service,
        serviceId: id,
        selected: active,
    });
    const samples = templates.map(({ name, durationMin, price }) => {
        const saved = services.find((s) => s.name === name);
        return saved
            ? toRow(saved)
            : {
                  name,
                  durationMin,
                  price,
                  bufferMin: 0,
                  // on the first visit everything is offered ticked
                  selected: services.length === 0,
              };
    });
    const own = services.filter(
        (s) => !templates.some((t) => t.name === s.name),
    );
    return [...samples, ...own.map(toRow)];
}

/** Sends only what differs from the saved service; false when the server refuses. */
async function saveChanges(
    saved: OfferedService,
    service: ServiceForm,
    selected: boolean,
): Promise<boolean> {
    if (selected !== saved.active) {
        const response = await setServiceVisibility(saved.id, selected);
        if (!response.ok) return false;
    }
    const changed =
        service.name !== saved.name ||
        service.durationMin !== saved.durationMin ||
        service.price !== saved.price;
    if (!selected || !changed) return true;
    const response = await updateService(saved.id, {
        ...saved,
        ...service,
    });
    return response.ok;
}
