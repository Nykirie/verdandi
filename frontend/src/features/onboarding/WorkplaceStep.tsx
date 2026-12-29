import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { type WorkplaceForm, workplaceSchema } from "../../api/schemas";
import { TextField } from "../../components/TextField";
import { StepCard } from "./StepCard";

export function WorkplaceStep({
    defaultValues,
    onType,
    onBack,
    onNext,
    onSkip,
}: {
    defaultValues?: WorkplaceForm;
    onType: (values: WorkplaceForm) => void;
    onBack: (values: WorkplaceForm) => void;
    onNext: (values: WorkplaceForm) => void;
    onSkip: () => void;
}) {
    const {
        register,
        getValues,
        handleSubmit,
        formState: { errors },
    } = useForm<WorkplaceForm>({
        resolver: zodResolver(workplaceSchema),
        defaultValues: defaultValues ?? { address: "", comesToClient: false },
    });
    const [atMyAddress, setAtMyAddress] = useState(!!defaultValues?.address);
    const withAddress = (values: WorkplaceForm) => ({
        ...values,
        address: atMyAddress ? values.address : "",
    });

    return (
        <StepCard
            step={3}
            title="Where do you work?"
            hint={"Choose one or both.\nYou can change this later in Settings."}
            onBack={() => onBack(withAddress(getValues()))}
        >
            <form
                className="mt-8 flex flex-col gap-6"
                onSubmit={handleSubmit((v) => onNext(withAddress(v)))}
                onChange={() => onType(getValues())}
                noValidate
            >
                <div className="grid grid-cols-2 gap-3">
                    <label className="relative block">
                        <input
                            type="checkbox"
                            className="peer sr-only"
                            checked={atMyAddress}
                            onChange={(e) => setAtMyAddress(e.target.checked)}
                        />
                        <span className="choice-tick">
                            <Check size={10} aria-hidden />
                        </span>
                        <span className="choice-card justify-center px-6 font-semibold">
                            At my address
                        </span>
                    </label>
                    <label className="relative block">
                        <input
                            type="checkbox"
                            className="peer sr-only"
                            {...register("comesToClient")}
                        />
                        <span className="choice-tick">
                            <Check size={10} aria-hidden />
                        </span>
                        <span className="choice-card justify-center px-6 font-semibold">
                            I go to people's addresses
                        </span>
                    </label>
                </div>

                {atMyAddress && (
                    <TextField
                        label="Your address"
                        error={errors.address?.message}
                        {...register("address")}
                    />
                )}

                <div className="flex flex-col gap-2">
                    <button
                        type="submit"
                        className="btn h-11 w-full rounded-full shadow-none btn-primary"
                    >
                        Next
                    </button>
                    <button
                        type="button"
                        className="btn h-11 w-full rounded-full btn-ghost"
                        onClick={onSkip}
                    >
                        Skip for now
                    </button>
                </div>
            </form>
        </StepCard>
    );
}
