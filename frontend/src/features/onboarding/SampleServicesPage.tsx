import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Navigate, useNavigate } from "react-router";
import { SampleServicesForm, sampleServicesSchema } from "../../api/schemas";
import {
    createService,
    getServiceTemplates,
    ServiceTemplate,
    servicesQuery,
} from "../../api/services";
import { FieldError } from "../../components/FieldError";
import { Loading } from "../../components/PageStatus";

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

    if (templates.isPending || services.isPending) return <Loading />;
    // the step is optional, so a failure here must not keep anyone out of the dashboard
    if (templates.isError || services.isError)
        return <Navigate to="/" replace />;

    return (
        <TemplatePicker
            templates={templates.data}
            hasServices={services.data.length > 0}
        />
    );
}

function TemplatePicker({
    templates,
    hasServices,
}: {
    templates: ServiceTemplate[];
    hasServices: boolean;
}) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [formError, setFormError] = useState("");
    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<SampleServicesForm>({
        resolver: zodResolver(sampleServicesSchema),
        defaultValues: {
            services: templates.map(({ name, durationMin, price }) => ({
                name,
                durationMin,
                price,
                bufferMin: 0,
                selected: true,
            })),
        },
    });
    const { fields } = useFieldArray({ control, name: "services" });
    const rows = useWatch({ control, name: "services" });
    const count = rows.filter((row) => row.selected).length;

    // nothing to suggest, or the step was already done
    if (templates.length === 0 || (hasServices && !isSubmitting && !formError))
        return <Navigate to="/" replace />;

    async function onSubmit(values: SampleServicesForm) {
        setFormError("");
        try {
            // one by one, so the services keep the order they are shown in
            for (const [index, row] of values.services.entries()) {
                if (!row.selected) continue;
                const response = await createService(row);
                if (!response.ok) {
                    setFormError("Some services were not saved. Try again.");
                    return;
                }
                // a retry must not save this one twice
                setValue(`services.${index}.selected`, false);
            }
            await queryClient.invalidateQueries({
                queryKey: servicesQuery.queryKey,
            });
            navigate("/", { replace: true });
        } catch {
            setFormError("Cannot reach the server.");
        }
    }

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-10">
            <p className="brand text-center text-primary">Verdandi</p>

            <div className="mt-6 rounded-xl border border-base-300 bg-base-100 p-4 sm:p-6">
                <p className="text-center text-xs font-semibold tracking-wide uppercase opacity-60">
                    Step 2 of 2
                </p>
                <h1 className="mt-1 text-center">Your services</h1>
                <p className="mt-2 text-center text-sm opacity-70">
                    Keep what you offer and adjust time and price. You can
                    change everything later.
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
                                {templates[index].name}
                            </label>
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
                                                aria-invalid={
                                                    !!errors.services?.[
                                                        index
                                                    ]?.[name]
                                                }
                                                {...register(
                                                    `services.${index}.${name}`,
                                                    { valueAsNumber: true },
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
                        </fieldset>
                    ))}

                    <FieldError message={formError} className="text-sm" />

                    <button
                        type="submit"
                        className="btn mt-2 h-11 w-full rounded-full shadow-none btn-primary"
                        disabled={count === 0 || isSubmitting}
                    >
                        {isSubmitting
                            ? "Adding…"
                            : `Add ${count} ${count === 1 ? "service" : "services"}`}
                    </button>
                    <button
                        type="button"
                        className="btn h-11 w-full rounded-full btn-ghost"
                        disabled={isSubmitting}
                        onClick={() => navigate("/", { replace: true })}
                    >
                        Skip for now
                    </button>
                </form>
            </div>
        </main>
    );
}
