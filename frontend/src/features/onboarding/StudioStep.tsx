import { ProfessionPicker } from "./ProfessionPicker";
import { PageNameFields } from "./PageNameFields";
import { OnboardingForm, onboardingSchema } from "../../api/schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { professionsQuery } from "../../api/professions";
import { useQuery } from "@tanstack/react-query";
import { findSlug } from "../../api/studios";
import { FieldError } from "../../components/FieldError";
import { useServerAction } from "../../lib/useServerAction";

const OTHER_PROFESSION = "Other";

export function StudioStep({
    defaultValues,
    nameError,
    onType,
    onNext,
}: {
    defaultValues?: OnboardingForm;
    nameError?: string;
    onType: (values: OnboardingForm) => void;
    onNext: (values: OnboardingForm, slug: string) => void;
}) {
    const { data: professions, isPending: professionsPending } =
        useQuery(professionsQuery);

    const {
        register: field,
        handleSubmit,
        watch,
        getValues,
        setError,
        formState: { errors, isSubmitting, isValid },
    } = useForm<OnboardingForm>({
        resolver: zodResolver(onboardingSchema),
        mode: "onChange",
        defaultValues: defaultValues ?? {
            professionId: "",
        },
    });
    const { error: formError, run } = useServerAction();
    const name = watch("studioName") ?? "";
    const professionId = watch("professionId");

    // "Other" always goes last; the rest are sorted by name.
    const sortedProfessions = [...(professions ?? [])].sort((a, b) => {
        if (a.name === OTHER_PROFESSION) return 1;
        if (b.name === OTHER_PROFESSION) return -1;
        return a.name.localeCompare(b.name);
    });

    const profession = sortedProfessions.find(
        (p) => p.professionId === professionId,
    );

    // asked here, so a reserved name does not come up only at the last step
    async function onSubmit(values: OnboardingForm) {
        await run(async () => {
            const response = await findSlug(values);
            if (response.ok) onNext(values, (await response.json()).slug);
            else if (response.status === 409)
                setError("studioName", {
                    message: "This name is not available.",
                });
            else return "Could not check the name. Try again.";
        });
    }

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-6 py-10">
            <p className="brand text-center text-primary">Verdandi</p>
            <div className="mt-6 rounded-3xl border border-base-200 bg-base-100 p-6 shadow-sm sm:p-8">
                <p className="text-center text-xs font-semibold tracking-wide uppercase opacity-60">
                    Step 1 of 4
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
                    onChange={() => onType(getValues())}
                    noValidate
                >
                    <ProfessionPicker
                        professions={sortedProfessions}
                        loading={professionsPending}
                        error={errors.professionId?.message}
                        field={field("professionId")}
                    />

                    <PageNameFields
                        profession={profession}
                        name={name}
                        error={errors.studioName?.message ?? nameError}
                        nameField={field("studioName")}
                    />
                    <FieldError message={formError} className="text-sm" />
                    <button
                        type="submit"
                        className="btn h-11 w-full rounded-full shadow-none btn-primary"
                        disabled={!isValid || isSubmitting}
                    >
                        {isSubmitting ? "Checking…" : "Next"}
                    </button>
                </form>
            </div>
        </main>
    );
}
