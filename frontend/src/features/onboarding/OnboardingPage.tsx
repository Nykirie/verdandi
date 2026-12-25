import { Navigate, useNavigate } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { type OnboardingForm, onboardingSchema } from "../../api/schemas";
import { PageNameFields } from "./PageNameFields";
import { ProfessionPicker } from "./ProfessionPicker";
import { professionsQuery } from "../../api/professions";
import { FieldError } from "../../components/FieldError";
import { createStudio, studioQuery } from "../../api/studios";
import { useServerAction } from "../../lib/useServerAction";

const OTHER_PROFESSION = "Other";

export function OnboardingPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { error: formError, run } = useServerAction();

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

    async function onSubmit(values: OnboardingForm) {
        await run(async () => {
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
                if (body.code === "STUDIO_LIMIT_REACHED")
                    return "You already have a studio.";
                if (body.code !== "SLUG_RESERVED")
                    return "This name was just taken. Try again.";
                setError("studioName", {
                    message: "This name is not available.",
                });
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
                return "Could not create the studio. Try again.";
            }
        });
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
                    <ProfessionPicker
                        professions={sortedProfessions}
                        loading={professionsPending}
                        error={errors.professionId?.message}
                        field={field("professionId")}
                    />

                    <PageNameFields
                        isPersonal={isPersonal}
                        profession={profession}
                        name={name}
                        error={errors.studioName?.message}
                        kindField={field("nameKind")}
                        nameField={field("studioName")}
                    />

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
