import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { type SpecialistForm, specialistSchema } from "../../api/schemas";
import { TextField } from "../../components/TextField";
import { StepCard } from "./StepCard";

export function ContactsStep({
    defaultValues,
    phoneError,
    onType,
    onBack,
    onNext,
}: {
    defaultValues?: SpecialistForm;
    phoneError?: string;
    onType: (values: SpecialistForm) => void;
    onBack: (values: SpecialistForm) => void;
    onNext: (values: SpecialistForm) => void;
}) {
    const {
        register,
        getValues,
        handleSubmit,
        formState: { errors },
    } = useForm<SpecialistForm>({
        resolver: zodResolver(specialistSchema),
        defaultValues: defaultValues ?? {
            specialistName: "",
            phone: "",
            instagram: "",
        },
    });

    return (
        <StepCard
            step={2}
            title="Set up your contacts"
            hint="You can change them later in Settings."
            onBack={() => onBack(getValues())}
        >
            <form
                className="mt-8 flex flex-col gap-6"
                onSubmit={handleSubmit(onNext)}
                onChange={() => onType(getValues())}
                noValidate
            >
                <TextField
                    label="Your name"
                    required
                    error={errors.specialistName?.message}
                    {...register("specialistName")}
                />
                <TextField
                    label="Your phone"
                    required
                    error={errors.phone?.message ?? phoneError}
                    {...register("phone")}
                />
                <TextField
                    label="Your Instagram"
                    error={errors.instagram?.message}
                    {...register("instagram")}
                />
                <button
                    type="submit"
                    className="btn h-11 w-full rounded-full shadow-none btn-primary"
                >
                    Next
                </button>
            </form>
        </StepCard>
    );
}
