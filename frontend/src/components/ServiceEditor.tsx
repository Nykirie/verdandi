import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ServiceForm, serviceSchema } from "../api/schemas";
import { servicesQuery } from "../api/services";
import { professionsQuery } from "../api/professions";
import { studioQuery } from "../api/studios";
import { serviceExample } from "../lib/serviceExamples";
import { FieldError } from "./FieldError";

const numberFields = [
    {
        name: "durationMin",
        label: "Duration",
        unit: "min",
        quickValues: [30, 45, 60, 90],
    },
    {
        name: "bufferMin",
        label: "Break after",
        unit: "min",
        quickValues: [0, 5, 10, 15],
    },
    {
        name: "price",
        label: "Price",
        unit: "€",
        quickValues: [10, 20, 30, 50],
    },
] as const;

const boxClass =
    "input h-10 w-full border-base-300 focus-within:border-primary focus-within:outline-primary focus:border-primary focus:outline-primary sm:h-9";
// the unit inside the box replaces the browser's up and down arrows
const numberClass =
    "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

type Props = {
    title: string;
    defaultValues?: ServiceForm;
    save: (values: ServiceForm) => Promise<Response>;
    onClose: () => void;
};

/** The form for adding a service and for editing one. */
export function ServiceEditor({ title, defaultValues, save, onClose }: Props) {
    const id = useId();
    const [formError, setFormError] = useState("");
    const queryClient = useQueryClient();
    const {
        register,
        handleSubmit,
        setValue,
        control,
        formState: { errors, isSubmitting },
    } = useForm<ServiceForm>({
        resolver: zodResolver(serviceSchema),
        defaultValues: defaultValues ?? { bufferMin: 0 },
    });

    const current = useWatch({ control });

    const { data: services } = useQuery(servicesQuery);
    // the categories already in use, to be picked with one tap
    const categories = [
        ...new Set((services ?? []).flatMap((s) => s.category || [])),
    ];

    const { data: studio } = useQuery(studioQuery);
    const { data: professions } = useQuery(professionsQuery);
    const example = serviceExample(
        professions?.find((p) => p.professionId === studio?.professionId)?.code,
    );

    async function onSubmit(values: ServiceForm) {
        setFormError("");
        try {
            const response = await save(values);
            if (!response.ok) {
                setFormError("Could not save the service. Try again.");
                return;
            }
            await queryClient.invalidateQueries({
                queryKey: servicesQuery.queryKey,
            });
            onClose();
        } catch {
            setFormError("Cannot reach the server.");
        }
    }

    const describe = (name: keyof ServiceForm) => ({
        id: `${id}-${name}`,
        "aria-invalid": !!errors[name],
        "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    });
    const errorUnder = (name: keyof ServiceForm) => (
        <FieldError
            id={`${id}-${name}-error`}
            message={errors[name]?.message}
            className="mt-1 text-sm"
        />
    );

    return (
        <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
        >
            <p className="font-semibold">{title}</p>

            <div>
                <label
                    htmlFor={`${id}-name`}
                    className="mb-1 block text-sm font-semibold"
                >
                    Name
                </label>
                <input
                    type="text"
                    placeholder={example.name}
                    autoFocus
                    className={boxClass}
                    {...describe("name")}
                    {...register("name")}
                />
                {errorUnder("name")}
            </div>

            <div>
                <label
                    htmlFor={`${id}-category`}
                    className="mb-1 block text-sm font-semibold"
                >
                    Category{" "}
                    <span className="font-normal opacity-70">(optional)</span>
                </label>
                <input
                    type="text"
                    maxLength={50}
                    placeholder={example.category}
                    className={boxClass}
                    {...describe("category")}
                    {...register("category")}
                />
                {errorUnder("category")}
                {categories.length > 0 && (
                    <div
                        className="mt-2 flex flex-wrap gap-1"
                        role="group"
                        aria-label="Your categories"
                    >
                        {categories.map((category) => (
                            <button
                                key={category}
                                type="button"
                                className={`btn h-10 rounded-full shadow-none btn-sm sm:h-7 ${current.category === category ? "border-primary bg-primary/10 text-primary" : "border-transparent bg-base-200/60"}`}
                                aria-pressed={current.category === category}
                                onClick={() =>
                                    setValue("category", category, {
                                        shouldValidate: true,
                                    })
                                }
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div>
                <label
                    htmlFor={`${id}-description`}
                    className="mb-1 block text-sm font-semibold"
                >
                    What's included{" "}
                    <span className="font-normal opacity-70">(optional)</span>
                </label>
                <textarea
                    rows={2}
                    maxLength={500}
                    placeholder={example.description}
                    className="textarea w-full border-base-300 focus:border-primary focus:outline-primary"
                    {...describe("description")}
                    {...register("description")}
                />
                {errorUnder("description")}
            </div>

            <div className="grid gap-4 sm:grid-cols-3 sm:gap-3">
                {numberFields.map(({ name, label, unit, quickValues }) => (
                    <div key={name}>
                        <label
                            htmlFor={`${id}-${name}`}
                            className="mb-1 block text-sm font-semibold"
                        >
                            {label}
                        </label>
                        <div className={boxClass}>
                            <input
                                type="number"
                                inputMode="decimal"
                                className={numberClass}
                                {...describe(name)}
                                {...register(name, { valueAsNumber: true })}
                            />
                            <span className="opacity-60">{unit}</span>
                        </div>
                        <div
                            className="mt-2 grid grid-cols-4 gap-1"
                            role="group"
                            aria-label={`Quick ${label.toLowerCase()}`}
                        >
                            {quickValues.map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    className={`btn h-10 rounded-full px-0 shadow-none btn-sm sm:h-7 ${current[name] === value ? "border-primary bg-primary/10 text-primary" : "border-transparent bg-base-200/60"}`}
                                    aria-pressed={current[name] === value}
                                    onClick={() =>
                                        setValue(name, value, {
                                            shouldValidate: true,
                                        })
                                    }
                                >
                                    {value}
                                </button>
                            ))}
                        </div>
                        {errorUnder(name)}
                    </div>
                ))}
            </div>

            <FieldError message={formError} />

            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    className="btn h-10 rounded-full btn-ghost sm:h-9"
                    onClick={onClose}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn h-10 rounded-full px-6 shadow-none btn-primary sm:h-9"
                >
                    {isSubmitting ? "Saving…" : "Save"}
                </button>
            </div>
        </form>
    );
}
