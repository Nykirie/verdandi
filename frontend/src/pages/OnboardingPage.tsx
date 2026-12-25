import { useState } from "react";
import {
    Check,
    Dumbbell,
    Ellipsis,
    Flower2,
    Hand,
    Info,
    type LucideIcon,
    Scissors,
    Sparkles,
    UserRound,
} from "lucide-react";
import { Navigate, useNavigate } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { type OnboardingForm, onboardingSchema } from "../api/schemas";
import { previewSlug } from "../lib/previewSlug";
import { professionsQuery } from "../api/professions";
import { FieldError } from "../components/FieldError";
import { createStudio, studioQuery } from "../api/studios";

const OTHER_PROFESSION = "Other";
const OTHER_CODE = "OTHER";

const PROFESSION_ICONS: Record<string, LucideIcon> = {
    NAILS: Hand,
    HAIR: Scissors,
    BARBER: UserRound,
    BEAUTY: Sparkles,
    MASSAGE: Flower2,
    FITNESS: Dumbbell,
    OTHER: Ellipsis,
};

const cardClass =
    "flex h-full cursor-pointer flex-col items-center gap-2 rounded-2xl border border-base-300 bg-base-100 p-3 text-center text-sm transition peer-checked:border-primary peer-checked:bg-base-200 peer-checked:text-primary peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:border-primary";

const tickClass =
    "pointer-events-none absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-content opacity-0 transition peer-checked:opacity-100";

export function OnboardingPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [formError, setFormError] = useState("");

    const { data: studio } = useQuery(studioQuery);
    const { data: professions, isPending: professionsPending } =
        useQuery(professionsQuery);

    const {
        register: field,
        handleSubmit,
        setError,
        watch,
        formState: { errors, isSubmitting, isSubmitSuccessful, isValid },
    } = useForm<OnboardingForm>({
        resolver: zodResolver(onboardingSchema),
        mode: "onChange",
        defaultValues: { nameKind: "studio", professionId: "" },
    });
    const isPersonal = watch("nameKind") === "personal";
    const name = watch("studioName") ?? "";
    const professionId = watch("professionId");

    // A user who already has a studio has nothing to set up here; one who has
    // just created it goes on to step 2.
    if (studio) {
        const justCreated = isSubmitting || isSubmitSuccessful;
        return (
            <Navigate to={justCreated ? "/onboarding/services" : "/"} replace />
        );
    }

    // "Other" always goes last; the rest are sorted by name.
    const sortedProfessions = [...(professions ?? [])].sort((a, b) => {
        if (a.name === OTHER_PROFESSION) return 1;
        if (b.name === OTHER_PROFESSION) return -1;
        return a.name.localeCompare(b.name);
    });

    const profession = sortedProfessions.find(
        (p) => p.professionId === professionId,
    );
    // Personal pages get the profession as a suffix, like on the server.
    const suffix =
        isPersonal && profession && profession.code !== OTHER_CODE
            ? previewSlug(profession.code)
            : "";
    const baseSlug = previewSlug(name);

    async function onSubmit(values: OnboardingForm) {
        setFormError("");
        try {
            const response = await createStudio(
                values.studioName,
                values.professionId,
                values.nameKind === "personal",
            );
            if (response.ok) {
                await queryClient.invalidateQueries({
                    queryKey: studioQuery.queryKey,
                });
                navigate("/onboarding/services", { replace: true });
            } else if (response.status === 409) {
                const body = await response.json();
                if (body.code === "SLUG_RESERVED") {
                    setError("studioName", {
                        message: "This name is not available.",
                    });
                } else if (body.code === "STUDIO_LIMIT_REACHED") {
                    setFormError("You already have a studio.");
                } else {
                    setFormError("This name was just taken. Try again.");
                }
            } else if (response.status === 400) {
                const body = await response.json();
                if (body.fieldErrors?.length) {
                    for (const e of body.fieldErrors) {
                        setError(e.field, { message: e.message });
                    }
                } else {
                    setError("professionId", {
                        message: "Choose another profession.",
                    });
                }
            } else {
                setFormError("Could not create the studio. Try again.");
            }
        } catch {
            setFormError("Cannot reach the server.");
        }
    }

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-6 py-10">
            <p className="brand text-center text-primary">Verdandi</p>

            <div className="mt-6 rounded-3xl border border-base-200 bg-base-100 p-6 shadow-sm sm:p-8">
                <p className="text-center text-xs font-semibold tracking-wide uppercase opacity-60">
                    Step 1 of 2
                </p>
                <h1 className="mt-1 text-center text-3xl">
                    Set up your studio
                </h1>
                <p className="mt-2 text-center text-sm opacity-70">
                    This is the page your clients will book on.
                </p>

                <form
                    className="mt-8 flex flex-col gap-6"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <fieldset
                        aria-describedby={
                            errors.professionId
                                ? "professionId-error"
                                : undefined
                        }
                    >
                        <legend className="mb-2 text-sm font-semibold">
                            What do you do?
                        </legend>
                        {professionsPending ? (
                            <p className="text-sm opacity-70">Loading…</p>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {sortedProfessions.map((p) => {
                                    const Icon =
                                        PROFESSION_ICONS[p.code] ?? Ellipsis;
                                    return (
                                        <label
                                            key={p.professionId}
                                            className="relative block"
                                        >
                                            <input
                                                type="radio"
                                                value={p.professionId}
                                                className="peer sr-only"
                                                {...field("professionId")}
                                            />
                                            <span className={tickClass}>
                                                <Check size={10} aria-hidden />
                                            </span>
                                            <span className={cardClass}>
                                                <Icon size={22} aria-hidden />
                                                {p.name}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}
                        <FieldError
                            id="professionId-error"
                            message={errors.professionId?.message}
                            className="mt-2 text-sm"
                        />
                    </fieldset>

                    <fieldset>
                        <legend className="mb-2 text-sm font-semibold">
                            How should clients find you?
                        </legend>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="relative block">
                                <input
                                    type="radio"
                                    value="studio"
                                    className="peer sr-only"
                                    {...field("nameKind")}
                                />
                                <span className={tickClass}>
                                    <Check size={10} aria-hidden />
                                </span>
                                <span className={cardClass}>
                                    <span className="font-semibold">
                                        A studio name
                                    </span>
                                    <span className="text-xs opacity-70">
                                        e.g. Maria Nails
                                    </span>
                                </span>
                            </label>
                            <label className="relative block">
                                <input
                                    type="radio"
                                    value="personal"
                                    className="peer sr-only"
                                    {...field("nameKind")}
                                />
                                <span className={tickClass}>
                                    <Check size={10} aria-hidden />
                                </span>
                                <span className={cardClass}>
                                    <span className="font-semibold">
                                        My own name
                                    </span>
                                    <span className="text-xs opacity-70">
                                        e.g. Maria Petrova
                                    </span>
                                </span>
                            </label>
                        </div>
                    </fieldset>

                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="studioName"
                            className="text-sm font-semibold"
                        >
                            {isPersonal ? "Your name" : "Studio name"}
                        </label>
                        <input
                            id="studioName"
                            type="text"
                            autoFocus
                            autoComplete={isPersonal ? "name" : "organization"}
                            placeholder={
                                isPersonal
                                    ? "e.g. Maria Petrova"
                                    : "e.g. Maria Nails"
                            }
                            className="input h-11 w-full border-base-300"
                            aria-invalid={!!errors.studioName}
                            aria-describedby={
                                errors.studioName
                                    ? "studioName-error"
                                    : undefined
                            }
                            {...field("studioName")}
                        />
                        <FieldError
                            id="studioName-error"
                            message={errors.studioName?.message}
                            className="text-sm"
                        />
                        <div className="flex flex-col gap-1.5 rounded-xl bg-base-200 px-3 py-2">
                            {baseSlug && suffix && (
                                <p
                                    className="flex items-center gap-1.5 text-xs text-primary"
                                    role="note"
                                >
                                    <Info
                                        size={13}
                                        className="shrink-0"
                                        aria-hidden
                                    />
                                    We add your profession to keep personal
                                    addresses unique.
                                </p>
                            )}
                            <p className="text-sm break-all">
                                <span className="opacity-60">Your page: </span>
                                <span className="font-semibold">
                                    {window.location.host}/
                                    {baseSlug || "your-name"}
                                    {baseSlug && suffix && (
                                        <span className="text-primary">
                                            -{suffix}
                                        </span>
                                    )}
                                </span>
                            </p>
                        </div>
                        <p className="text-xs opacity-60">
                            A preview. The final address is confirmed when you
                            create the studio.
                        </p>
                    </div>

                    <FieldError message={formError} className="text-sm" />

                    <button
                        type="submit"
                        className="btn h-11 w-full rounded-full shadow-none btn-primary"
                        disabled={!isValid || isSubmitting}
                    >
                        {isSubmitting && (
                            <span className="loading loading-sm loading-spinner" />
                        )}
                        {isSubmitting ? "Creating…" : "Create studio"}
                    </button>
                </form>
            </div>
        </main>
    );
}
