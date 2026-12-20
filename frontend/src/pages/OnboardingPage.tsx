import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createStudio, getProfessions, getStudios } from "../api/api";
import { type OnboardingForm, onboardingSchema } from "../api/schemas";

const OTHER_PROFESSION = "Other";

export function OnboardingPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [formError, setFormError] = useState("");

    const { data: studios } = useQuery({
        queryKey: ["studios"],
        queryFn: getStudios,
    });
    const { data: professions, isPending: professionsPending } = useQuery({
        queryKey: ["professions"],
        queryFn: getProfessions,
    });

    const {
        register: field,
        handleSubmit,
        setError,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<OnboardingForm>({
        resolver: zodResolver(onboardingSchema),
        defaultValues: { nameKind: "studio" },
    });
    const isPersonal = watch("nameKind") === "personal";

    // A user who already has a studio has nothing to set up here.
    if (studios && studios.length > 0) return <Navigate to="/" replace />;

    // "Other" always goes last; the rest are sorted by name.
    const sortedProfessions = [...(professions ?? [])].sort((a, b) => {
        if (a.name === OTHER_PROFESSION) return 1;
        if (b.name === OTHER_PROFESSION) return -1;
        return a.name.localeCompare(b.name);
    });

    async function onSubmit(values: OnboardingForm) {
        setFormError("");
        try {
            const response = await createStudio(
                values.studioName,
                values.professionId,
                values.nameKind === "personal",
            );
            if (response.ok) {
                await queryClient.invalidateQueries({ queryKey: ["studios"] });
                navigate("/", { replace: true });
            } else if (response.status === 409) {
                const body = await response.json();
                if (body.code === "SLUG_RESERVED") {
                    setError("studioName", {
                        message: "This name is not available.",
                    });
                } else {
                    setFormError("You already have a studio.");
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
        <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-10">
            <p className="brand text-center text-primary">Verdandi</p>
            <h1 className="mt-6 text-center text-3xl">Set up your studio</h1>
            <p className="mt-2 text-center text-sm opacity-70">
                This is the page your clients will book on.
            </p>

            <form
                className="mt-8 flex flex-col gap-2"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <div
                    className="join mb-2 w-full"
                    role="radiogroup"
                    aria-label="What is the page called after?"
                >
                    <input
                        type="radio"
                        value="studio"
                        aria-label="Studio name"
                        className="btn join-item flex-1 shadow-none"
                        {...field("nameKind")}
                    />
                    <input
                        type="radio"
                        value="personal"
                        aria-label="My own name"
                        className="btn join-item flex-1 shadow-none"
                        {...field("nameKind")}
                    />
                </div>

                <label htmlFor="studioName" className="text-sm font-semibold">
                    {isPersonal ? "Your name" : "Studio name"}
                </label>
                <input
                    id="studioName"
                    type="text"
                    autoComplete={isPersonal ? "name" : "organization"}
                    className="input h-11 w-full border-base-300"
                    {...field("studioName")}
                />
                {errors.studioName && (
                    <p className="error" role="alert">
                        {errors.studioName.message}
                    </p>
                )}

                <label
                    htmlFor="professionId"
                    className="mt-3 text-sm font-semibold"
                >
                    What do you do?
                </label>
                <select
                    id="professionId"
                    className="select h-11 w-full border-base-300"
                    defaultValue=""
                    disabled={professionsPending}
                    {...field("professionId")}
                >
                    <option value="">Choose…</option>
                    {sortedProfessions.map((p) => (
                        <option key={p.professionId} value={p.professionId}>
                            {p.name}
                        </option>
                    ))}
                </select>
                {errors.professionId && (
                    <p className="error" role="alert">
                        {errors.professionId.message}
                    </p>
                )}

                {formError && (
                    <p className="error" role="alert">
                        {formError}
                    </p>
                )}

                <button
                    type="submit"
                    className="btn mt-3 h-11 w-full rounded-full shadow-none btn-primary"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Creating…" : "Create studio"}
                </button>
            </form>
        </main>
    );
}
