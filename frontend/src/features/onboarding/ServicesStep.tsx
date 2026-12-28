import { useFieldArray, useForm } from "react-hook-form";
import { SampleServicesForm, sampleServicesSchema } from "../../api/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { getServiceTemplates, ServiceTemplate } from "../../api/services";
import { FieldError } from "../../components/FieldError";
import { Loading } from "../../components/PageStatus";
import { useState } from "react";
import { StepCard } from "./StepCard";

const boxClass =
    "input h-10 w-full border-base-300 has-[[aria-invalid=true]]:border-error";
const numberFields = [
    { name: "durationMin", label: "Duration", unit: "min" },
    { name: "price", label: "Price", unit: "€" },
] as const;
type Props = {
    defaultValues?: SampleServicesForm;
    onType: (values: SampleServicesForm) => void;
    onBack: (values: SampleServicesForm) => void;
    onCreate: (values: SampleServicesForm) => Promise<void>;
    onSkip: () => Promise<void>;
    slug: string;
    formError: string;
};

export function ServicesStep({
    professionId,
    defaultValues,
    ...props
}: Props & { professionId: string }) {
    const templates = useQuery({
        queryKey: ["service-templates", professionId],
        queryFn: () => getServiceTemplates(professionId),
    });
    if (!templates.data) return <Loading />;

    const initial = defaultValues ?? {
        services: templates.data.map((t) => ({
            ...t,
            bufferMin: 0,
            selected: true,
        })),
    };
    return (
        <ServicesForm
            {...props}
            templates={templates.data}
            defaultValues={initial}
        />
    );
}

function ServicesForm({
    templates,
    defaultValues,
    slug,
    formError,
    onType,
    onBack,
    onCreate,
    onSkip,
}: Required<Props> & { templates: ServiceTemplate[] }) {
    const [skipping, setSkipping] = useState(false);
    async function skip() {
        setSkipping(true);
        await onSkip();
        setSkipping(false);
    }
    const {
        register,
        handleSubmit,
        control,
        getValues,
        formState: { errors, isSubmitting },
    } = useForm<SampleServicesForm>({
        resolver: zodResolver(sampleServicesSchema),
        defaultValues,
    });
    const busy = isSubmitting || skipping;
    const { fields, append, remove } = useFieldArray({
        control,
        name: "services",
    });

    return (
        <StepCard
            step={4}
            title="Your services"
            hint="Keep what you offer and adjust time and price. You can change everything and add more later."
            busy={busy}
            onBack={() => onBack(getValues())}
        >
            <form
                className="mt-6 flex flex-col gap-3"
                onSubmit={handleSubmit(onCreate)}
                onChange={() => onType(getValues())}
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
                                    placeholder="Service name *"
                                    required
                                    aria-describedby={
                                        errors.services?.[index]?.name
                                            ? `${field.id}-name-error`
                                            : undefined
                                    }
                                    className="input h-10 flex-1 border-base-300 aria-invalid:border-error"
                                    aria-invalid={
                                        !!errors.services?.[index]?.name
                                    }
                                    {...register(`services.${index}.name`)}
                                />
                            )}
                        </label>
                        <FieldError
                            id={`${field.id}-name-error`}
                            message={errors.services?.[index]?.name?.message}
                            className="mt-1 text-sm"
                        />
                        <div className="mt-3 grid grid-cols-2 gap-3">
                            {numberFields.map(({ name, label, unit }) => (
                                <div key={name}>
                                    <label className="block text-sm">
                                        <span
                                            className={`mb-1 block ${name === "durationMin" ? "required-mark" : ""}`}
                                        >
                                            {label}
                                        </span>
                                        <span className={boxClass}>
                                            <input
                                                type="number"
                                                inputMode="decimal"
                                                className="no-spinner"
                                                placeholder={
                                                    name === "price"
                                                        ? "0"
                                                        : undefined
                                                }
                                                required={
                                                    name === "durationMin"
                                                }
                                                aria-describedby={
                                                    errors.services?.[index]?.[
                                                        name
                                                    ]
                                                        ? `${field.id}-${name}-error`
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
                                                        ? {
                                                              setValueAs:
                                                                  Number,
                                                          }
                                                        : {
                                                              valueAsNumber: true,
                                                          },
                                                )}
                                            />
                                            <span className="opacity-60">
                                                {unit}
                                            </span>
                                        </span>
                                    </label>
                                    <FieldError
                                        id={`${field.id}-${name}-error`}
                                        message={
                                            errors.services?.[index]?.[name]
                                                ?.message
                                        }
                                        className="mt-1"
                                    />
                                </div>
                            ))}
                        </div>
                        {index >= templates.length && (
                            <button
                                type="button"
                                className="btn mt-2 rounded-full btn-ghost text-error btn-sm"
                                onClick={() => {
                                    remove(index);
                                    onType(getValues());
                                }}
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
                <div className="rounded-xl bg-base-200 px-3 py-2 text-sm">
                    <p className="break-all">
                        <span className="opacity-60">Your page: </span>
                        <span className="font-semibold">
                            {`${window.location.host}/${slug}`}
                        </span>
                    </p>
                    <p className="mt-1 text-xs opacity-70">
                        Not reserved until you create the studio.
                    </p>
                </div>
                <FieldError message={formError} className="text-sm" />
                <button
                    type="submit"
                    className="btn mt-2 h-11 w-full rounded-full shadow-none btn-primary"
                    disabled={busy}
                >
                    {busy && (
                        <span className="loading loading-sm loading-spinner" />
                    )}
                    {busy ? "Saving…" : "Create studio"}
                </button>
                <button
                    type="button"
                    className="btn h-11 w-full rounded-full btn-ghost"
                    disabled={busy}
                    onClick={skip}
                >
                    Skip for now
                </button>
            </form>
        </StepCard>
    );
}
