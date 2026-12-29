import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ServiceForm, serviceSchema } from "../../../api/schemas";
import { servicesQuery } from "../../../api/services";
import { categoriesQuery } from "../../../api/categories";
import { professionsQuery } from "../../../api/professions";
import { studioQuery } from "../../../api/studios";
import { serviceExample } from "./serviceExamples";
import { FieldError } from "../../../components/FieldError";
import { expectOk, useServerAction } from "../../../lib/useServerAction";
import { NO_CATEGORY } from "../serviceList";

const usualDurations = [30, 45, 60, 90];

// an empty box is "no value", not NaN, which the other form would then show as text
function toMinutes(value: string) {
    const minutes = Number(value);
    return value === "" || Number.isNaN(minutes) ? undefined : minutes;
}

// an empty price means the service is free
function toPrice(value: unknown) {
    return Number(value || 0);
}

const boxClass =
    "input h-10 w-full border-base-300 bg-base-200/50 focus-within:border-primary focus-within:outline-primary focus:border-primary focus:outline-primary sm:h-9";
// the form is white; what can be typed into is tinted
const labelClass = "mb-1.5 block text-sm font-semibold";
const optionalClass = "font-normal opacity-70";
const segmentClass = (chosen: boolean) =>
    `btn h-9 min-h-0 flex-1 border-0 px-0 shadow-none sm:h-8 ${chosen ? "bg-base-100 font-semibold" : "bg-transparent font-normal"}`;
const linkClass = "btn h-auto min-h-0 p-0 text-primary btn-link no-underline";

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
    const { error: formError, run } = useServerAction([servicesQuery.queryKey]);
    const {
        register,
        handleSubmit,
        setValue,
        control,
        formState: { errors, isSubmitting },
    } = useForm<ServiceForm>({
        resolver: zodResolver(serviceSchema),
        // free and without a break unless set, also when only the category is given
        defaultValues: { bufferMin: 0, price: 0, ...defaultValues },
    });

    const current = useWatch({ control });

    const { data: categories = [] } = useQuery(categoriesQuery);

    const { data: studio } = useQuery(studioQuery);
    const { data: professions } = useQuery(professionsQuery);
    const example = serviceExample(
        professions?.find((p) => p.professionId === studio?.professionId)?.code,
    );

    // the rarer fields stay out of the way until asked for, unless they are already filled
    const [asked, setAsked] = useState({
        duration: false,
        break: false,
        description: false,
    });
    const ask = (field: keyof typeof asked) =>
        setAsked((was) => ({ ...was, [field]: true }));
    const duration = current.durationMin;
    const otherDuration =
        asked.duration || (!!duration && !usualDurations.includes(duration));
    const showBreak = asked.break || !!current.bufferMin || !!errors.bufferMin;
    const showDescription =
        asked.description || !!current.description || !!errors.description;
    // the usual durations help with a new service; an existing one shows its own
    const [isNew] = useState(() => !defaultValues?.name);
    // added from a category, so there is nothing to ask; editing can move it
    const fromCategory = isNew && !!defaultValues?.categoryId;

    // a new service is one line; an existing one opens with all it has
    const [quick, setQuick] = useState(isNew);

    // closes an optional field and clears what was in it
    const removeButton = (
        field: "break" | "description",
        label: string,
        clear: () => void,
    ) => (
        <button
            type="button"
            className="btn btn-circle btn-ghost btn-xs"
            aria-label={label}
            onClick={() => {
                setAsked((was) => ({ ...was, [field]: false }));
                clear();
            }}
        >
            <X size={14} />
        </button>
    );

    async function onSubmit(values: ServiceForm) {
        const saved = await run(() =>
            expectOk(save(values), "Could not save the service. Try again."),
        );
        if (saved) onClose();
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

    const numberInput = (
        name: "durationMin" | "bufferMin" | "price",
        unit: string,
        focus = false,
    ) => (
        <div className={`${boxClass} max-w-40`}>
            <input
                type="number"
                inputMode="decimal"
                className="no-spinner"
                autoFocus={focus}
                {...describe(name)}
                {...register(
                    name,
                    name === "durationMin"
                        ? { setValueAs: toMinutes }
                        : name === "price"
                          ? {
                                setValueAs: toPrice,
                                // left empty it shows what will be saved
                                onBlur: (event) => {
                                    event.target.value ||= "0";
                                },
                            }
                          : { valueAsNumber: true },
                )}
                // so that typing replaces the 0
                onFocus={(event) => {
                    if (event.target.value === "0") event.target.select();
                }}
            />
            <span className="opacity-60">{unit}</span>
        </div>
    );

    const nameInput = (placeholder: string) => (
        <input
            type="text"
            placeholder={placeholder}
            autoFocus
            className={boxClass}
            {...describe("name")}
            {...register("name")}
        />
    );

    if (quick) {
        return (
            <form
                className="flex flex-col gap-3 bg-base-100 p-4"
                onSubmit={handleSubmit(onSubmit, (invalid) => {
                    // the one line cannot show what is wrong with a field it does not have
                    if (invalid.bufferMin || invalid.description)
                        setQuick(false);
                })}
                noValidate
            >
                <p className="text-lg font-bold">{title}</p>
                <div className="flex flex-wrap items-start gap-2">
                    <div className="min-w-44 flex-1">
                        <label htmlFor={`${id}-name`} className="sr-only">
                            Name
                        </label>
                        {nameInput("Service name")}
                        {errorUnder("name")}
                    </div>
                    <div className="w-24">
                        <label
                            htmlFor={`${id}-durationMin`}
                            className="sr-only"
                        >
                            Minutes
                        </label>
                        <div className={boxClass}>
                            {/* text, not number: the suggestions also show in Safari */}
                            <input
                                type="text"
                                inputMode="numeric"
                                list={`${id}-durations`}
                                {...describe("durationMin")}
                                {...register("durationMin", {
                                    setValueAs: toMinutes,
                                })}
                            />
                            <span className="opacity-60">min</span>
                        </div>
                        <datalist id={`${id}-durations`}>
                            {usualDurations.map((minutes) => (
                                <option
                                    key={minutes}
                                    value={minutes}
                                    aria-label={`${minutes} min`}
                                />
                            ))}
                        </datalist>
                        {errorUnder("durationMin")}
                    </div>
                    <div className="w-24">
                        <label htmlFor={`${id}-price`} className="sr-only">
                            Price
                        </label>
                        {numberInput("price", "€")}
                        {errorUnder("price")}
                    </div>
                </div>
                <FieldError message={formError} />
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        className={`mr-auto ${linkClass}`}
                        onClick={() => setQuick(false)}
                    >
                        More options
                    </button>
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
                        {isSubmitting ? "Saving…" : "Add"}
                    </button>
                </div>
            </form>
        );
    }

    return (
        <form
            className="flex flex-col gap-5 bg-base-100 p-4"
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
                {nameInput(example.name)}
                {errorUnder("name")}
            </div>

            <div className="flex flex-wrap items-start gap-4">
                {isNew ? (
                    <div className="min-w-56 flex-1">
                        <p className={labelClass}>
                            Duration{" "}
                            <span className={optionalClass}>(min)</span>
                        </p>
                        <div
                            className="flex rounded-field bg-base-200 p-0.5"
                            role="group"
                            aria-label="Duration"
                        >
                            {usualDurations.map((minutes) => {
                                const chosen =
                                    !otherDuration && duration === minutes;
                                return (
                                    <button
                                        key={minutes}
                                        type="button"
                                        className={segmentClass(chosen)}
                                        aria-label={`${minutes} min`}
                                        aria-pressed={chosen}
                                        onClick={() => {
                                            setAsked((was) => ({
                                                ...was,
                                                duration: false,
                                            }));
                                            setValue("durationMin", minutes, {
                                                shouldValidate: true,
                                            });
                                        }}
                                    >
                                        {minutes}
                                    </button>
                                );
                            })}
                            {/* another duration is typed where its button was */}
                            {otherDuration ? (
                                <div className="flex h-9 min-w-0 flex-[1.6] items-center gap-1 rounded-field bg-base-100 px-2 text-sm font-semibold focus-within:outline-2 focus-within:outline-primary sm:h-8">
                                    <label
                                        htmlFor={`${id}-durationMin`}
                                        className="sr-only"
                                    >
                                        Minutes
                                    </label>
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        className="w-full min-w-0 no-spinner bg-transparent text-right outline-none"
                                        autoFocus={asked.duration}
                                        {...describe("durationMin")}
                                        {...register("durationMin", {
                                            setValueAs: toMinutes,
                                        })}
                                    />
                                    <span className="font-normal opacity-60">
                                        min
                                    </span>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    className={`${segmentClass(false)} flex-[1.6]`}
                                    aria-label="Other duration"
                                    onClick={() => ask("duration")}
                                >
                                    …
                                </button>
                            )}
                        </div>
                        {errorUnder("durationMin")}
                    </div>
                ) : (
                    <div className="w-32">
                        <label
                            htmlFor={`${id}-durationMin`}
                            className={labelClass}
                        >
                            Duration
                        </label>
                        {numberInput("durationMin", "min")}
                        {errorUnder("durationMin")}
                    </div>
                )}

                <div className="w-32">
                    <label htmlFor={`${id}-price`} className={labelClass}>
                        Price
                    </label>
                    {numberInput("price", "€")}
                    {errorUnder("price")}
                </div>
            </div>

            {categories.length > 0 && !fromCategory && (
                <div>
                    <label htmlFor={`${id}-category`} className={labelClass}>
                        Category
                    </label>
                    {/* a list, which stays one line however many categories there are */}
                    <select
                        id={`${id}-category`}
                        className="select w-full border-base-300"
                        value={current.categoryId ?? ""}
                        onChange={(event) =>
                            setValue("categoryId", event.target.value || null)
                        }
                    >
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                        <option value="">{NO_CATEGORY}</option>
                    </select>
                </div>
            )}

            {showBreak && (
                <div>
                    <div className="mb-1.5 flex items-center gap-1">
                        <label
                            htmlFor={`${id}-bufferMin`}
                            className="text-sm font-semibold"
                        >
                            Break after
                        </label>
                        {removeButton("break", "Remove break", () =>
                            setValue("bufferMin", 0, { shouldValidate: true }),
                        )}
                    </div>
                    {numberInput("bufferMin", "min", asked.break)}
                    {errorUnder("bufferMin")}
                </div>
            )}

            {showDescription && (
                <div>
                    <div className="mb-1.5 flex items-center gap-1">
                        <label
                            htmlFor={`${id}-description`}
                            className="text-sm font-semibold"
                        >
                            What's included{" "}
                            <span className={optionalClass}>(optional)</span>
                        </label>
                        {removeButton(
                            "description",
                            "Remove what's included",
                            () =>
                                setValue("description", "", {
                                    shouldValidate: true,
                                }),
                        )}
                    </div>
                    <textarea
                        rows={2}
                        maxLength={500}
                        autoFocus={asked.description}
                        placeholder={example.description}
                        className="textarea w-full border-base-300 bg-base-200/50 focus:border-primary focus:outline-primary"
                        {...describe("description")}
                        {...register("description")}
                    />
                    {errorUnder("description")}
                </div>
            )}

            {(!showBreak || !showDescription) && (
                <div className="flex flex-wrap gap-5">
                    {!showBreak && (
                        <button
                            type="button"
                            className={linkClass}
                            onClick={() => ask("break")}
                        >
                            + Break after
                        </button>
                    )}
                    {!showDescription && (
                        <button
                            type="button"
                            className={linkClass}
                            onClick={() => ask("description")}
                        >
                            + What's included
                        </button>
                    )}
                </div>
            )}

            <FieldError message={formError} />

            <div className="flex justify-end gap-2">
                {!defaultValues?.name && (
                    <button
                        type="button"
                        className={`mr-auto ${linkClass}`}
                        onClick={() => setQuick(true)}
                    >
                        Fewer options
                    </button>
                )}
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
                    {isSubmitting
                        ? "Saving…"
                        : defaultValues?.name
                          ? "Save"
                          : "Add"}
                </button>
            </div>
        </form>
    );
}
