import {
    Check,
    Dumbbell,
    Ellipsis,
    Flower2,
    Hand,
    type LucideIcon,
    Scissors,
    Sparkles,
    UserRound,
} from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { Profession } from "../../api/professions";
import { FieldError } from "../../components/FieldError";

const PROFESSION_ICONS: Record<string, LucideIcon> = {
    NAILS: Hand,
    HAIR: Scissors,
    BARBER: UserRound,
    BEAUTY: Sparkles,
    MASSAGE: Flower2,
    FITNESS: Dumbbell,
    OTHER: Ellipsis,
};

type Props = {
    professions: Profession[];
    loading: boolean;
    error?: string;
    field: UseFormRegisterReturn;
};

/** "What do you do?" as a grid of cards. */
export function ProfessionPicker({
    professions,
    loading,
    error,
    field,
}: Props) {
    return (
        <fieldset aria-describedby={error ? "professionId-error" : undefined}>
            <legend className="mb-2 required-mark text-sm font-semibold">
                What do you do?
            </legend>
            {loading ? (
                <p className="text-sm opacity-70">Loading…</p>
            ) : (
                <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3">
                    {professions.map((p) => {
                        const Icon = PROFESSION_ICONS[p.code] ?? Ellipsis;
                        return (
                            <label
                                key={p.professionId}
                                className="relative block"
                            >
                                <input
                                    type="radio"
                                    value={p.professionId}
                                    className="peer sr-only"
                                    required
                                    {...field}
                                />
                                <span className="choice-tick">
                                    <Check size={10} aria-hidden />
                                </span>
                                <span className="choice-card">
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
                message={error}
                className="mt-2 text-sm"
            />
        </fieldset>
    );
}
