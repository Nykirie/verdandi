import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ServiceForm, serviceSchema } from "../api/schemas";
import { servicesQuery } from "../api/services";
import { categoriesQuery } from "../api/categories";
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
// labels are small capitals, so they never look like something typed
const labelClass = "mb-1.5 block text-xs font-bold tracking-wide uppercase";
const optionalClass = "font-normal normal-case opacity-70";
// white until picked, then filled
const chipClass = (chosen: boolean) =>
    `btn h-10 rounded-full shadow-none btn-sm sm:h-7 ${chosen ? "btn-primary" : "border-base-300 bg-base-100 font-normal"}`;
// the unit inside the box replaces the browser's up and down arrows
const numberClass =
    "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

type Props = {
    title: string;
    defaultValues?: Partial<ServiceForm>;
    save: (values: ServiceForm) => Promise<Response>;
    onClose: () => void;
    /** Offered only for a service that already exists. */
    onRemove?: () => void;
    /** Settings that apply at once, shown under the title. */
    children?: ReactNode;
};

/** The form for adding a service and for editing one. */
export function ServiceEditor({
    title,
    defaultValues,
    save,
    onClose,
    onRemove,
    children,
}: Props) {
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

    const { data: categories = [] } = useQuery(categoriesQuery);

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
            className="flex flex-col gap-5 bg-base-200 p-4"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
        >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <p className="text-lg font-bold">{title}</p>
                {children}
            </div>

            <div>
                <label htmlFor={`${id}-name`} className={labelClass}>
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

            {categories.length > 0 && (
                <div>
                    <p className={labelClass}>
                        Category{" "}
                        <span className={optionalClass}>(optional)</span>
                    </p>
                    <div
                        className="flex flex-wrap gap-1"
                        role="group"
                        aria-label="Category"
                    >
                        {categories.map((category) => {
                            const chosen = current.categoryId === category.id;
                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    className={chipClass(chosen)}
                                    aria-pressed={chosen}
                                    // a second tap takes the service out of the category
                                    onClick={() =>
                                        setValue(
                                            "categoryId",
                                            chosen ? null : category.id,
                                        )
                                    }
                                >
                                    {category.name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div>
                <label htmlFor={`${id}-description`} className={labelClass}>
                    What's included{" "}
                    <span className={optionalClass}>(optional)</span>
                </label>
                <textarea
                    rows={2}
                    maxLength={500}
                    placeholder={example.description}
                    className="textarea w-full border-base-300 bg-base-100 focus:border-primary focus:outline-primary"
                    {...describe("description")}
                    {...register("description")}
                />
                {errorUnder("description")}
            </div>

            <div className="grid gap-4 sm:grid-cols-3 sm:gap-3">
                {numberFields.map(({ name, label, unit, quickValues }) => (
                    <div key={name}>
                        <label htmlFor={`${id}-${name}`} className={labelClass}>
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
                                    className={`px-0 ${chipClass(current[name] === value)}`}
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
                {onRemove && (
                    <button
                        type="button"
                        className="btn mr-auto h-10 rounded-full btn-ghost text-error sm:h-9"
                        onClick={onRemove}
                    >
                        <span>
                            Remove
                            <span className="sr-only sm:not-sr-only">
                                {" "}
                                service
                            </span>
                        </span>
                    </button>
                )}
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
