import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { SampleServicesForm, sampleServicesSchema } from "../../api/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { getServiceTemplates } from "../../api/services";
import { FieldError } from "../../components/FieldError";
import { StepCard } from "./StepCard";

// the same soft fields as in the service form of the dashboard
const boxClass =
    "input h-10 w-full border-base-300 bg-base-200/50 focus-within:border-primary focus-within:outline-primary has-[[aria-invalid=true]]:border-error";
const numberFields = [
    { name: "durationMin", label: "Duration", unit: "min" },
    { name: "price", label: "Price", unit: "€" },
] as const;
type Props = {
    professionId: string;
    defaultValues?: SampleServicesForm;
    onType: (values: SampleServicesForm) => void;
    onBack: (values: SampleServicesForm) => void;
    onCreate: (values: SampleServicesForm) => Promise<void>;
    slug: string;
    formError: string;
};

export function ServicesStep({
    professionId,
    defaultValues,
    slug,
    formError,
    onType,
    onBack,
    onCreate,
}: Props) {
    const templates = useQuery({
        queryKey: ["service-templates", professionId],
        queryFn: () => getServiceTemplates(professionId),
    });
    const {
        register,
        handleSubmit,
        control,
        getValues,
        formState: { errors, isSubmitting },
    } = useForm<SampleServicesForm>({
        resolver: zodResolver(sampleServicesSchema),
        defaultValues: defaultValues ?? { services: [] },
    });
    const { fields, append, remove } = useFieldArray({
        control,
        name: "services",
    });
    // without a ready-made service in the list they can be added (again)
    const hasReady = useWatch({ control, name: "services" }).some(
        (service) => service.ready,
    );

    function add(
        services: SampleServicesForm["services"],
        { focus }: { focus: boolean },
    ) {
        append(services, { shouldFocus: focus });
        onType(getValues());
    }

    return (
        <StepCard
            step={4}
            title="Your services"
            hint="Add your services now, or later from your dashboard."
            busy={isSubmitting}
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
                        className="rounded-xl border border-l-4 border-base-300 border-l-primary p-3"
                    >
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
                            className="input h-10 w-full border-base-300 bg-base-200/50 font-semibold focus:border-primary focus:outline-primary aria-invalid:border-error"
                            aria-invalid={!!errors.services?.[index]?.name}
                            {...register(`services.${index}.name`)}
                        />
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
                    </fieldset>
                ))}
                {!hasReady && !!templates.data?.length && (
                    <button
                        type="button"
                        className="btn h-11 rounded-full btn-outline btn-primary"
                        onClick={() =>
                            add(
                                templates.data.map((template) => ({
                                    ...template,
                                    bufferMin: 0,
                                    ready: true,
                                })),
                                // no keyboard popping up on a phone
                                { focus: false },
                            )
                        }
                    >
                        Start with examples
                    </button>
                )}
                <button
                    type="button"
                    className="btn h-11 rounded-full btn-outline btn-primary"
                    onClick={() =>
                        add(
                            [
                                {
                                    name: "",
                                    durationMin: 60,
                                    bufferMin: 0,
                                    price: 0,
                                },
                            ],
                            { focus: true },
                        )
                    }
                >
                    + Add a service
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
                    disabled={isSubmitting}
                >
                    {isSubmitting && (
                        <span className="loading loading-sm loading-spinner" />
                    )}
                    {isSubmitting ? "Saving…" : "Create studio"}
                </button>
            </form>
        </StepCard>
    );
}
