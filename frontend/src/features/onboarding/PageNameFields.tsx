import { Check } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { Profession } from "../../api/professions";
import { FieldError } from "../../components/FieldError";
import { cardClass, tickClass } from "./choiceCard";
import { previewSlug } from "./previewSlug";

const OTHER_CODE = "OTHER";
const STUDIO_EXAMPLES: Record<string, string> = {
    NAILS: "Your Nails Salon",
    HAIR: "Your Hair Salon",
    BARBER: "Your Barbershop",
    BEAUTY: "Your Beauty Studio",
    MASSAGE: "Your Massage Studio",
    FITNESS: "Your Fitness coach",
};
// on a phone one title wraps and the other does not; both get two lines, so the texts line up
const titleClass = "flex min-h-10 items-center font-semibold sm:min-h-0";
// room for two lines, so a shorter text does not resize the cards
const hintClass = "flex min-h-8 items-center text-xs opacity-70";

type Props = {
    isPersonal: boolean;
    profession?: Profession;
    name: string;
    error?: string;
    kindField: UseFormRegisterReturn;
    nameField: UseFormRegisterReturn;
};

/** The page's name, and a preview of the address it gives. */
export function PageNameFields({
    isPersonal,
    profession,
    name,
    error,
    kindField,
    nameField,
}: Props) {
    // Personal pages get the profession as a suffix, like on the server.
    const suffix =
        isPersonal && profession && profession.code !== OTHER_CODE
            ? previewSlug(profession.code)
            : "";
    const baseSlug = previewSlug(name);

    return (
        <>
            <fieldset>
                <legend className="mb-2 text-sm font-semibold">
                    Name your page
                </legend>
                <div className="grid grid-cols-2 gap-3">
                    <label className="relative block">
                        <input
                            type="radio"
                            value="studio"
                            className="peer sr-only"
                            {...kindField}
                        />
                        <span className={tickClass}>
                            <Check size={10} aria-hidden />
                        </span>
                        <span className={cardClass}>
                            <span className={titleClass}>
                                Use my studio name
                            </span>
                            <span className={hintClass}>
                                Your brand, as it is
                            </span>
                        </span>
                    </label>
                    <label className="relative block">
                        <input
                            type="radio"
                            value="personal"
                            className="peer sr-only"
                            {...kindField}
                        />
                        <span className={tickClass}>
                            <Check size={10} aria-hidden />
                        </span>
                        <span className={cardClass}>
                            <span className={titleClass}>Use my name</span>
                            <span className={hintClass}>
                                {profession?.code === OTHER_CODE
                                    ? "Your own name"
                                    : "We add your profession to the address"}
                            </span>
                        </span>
                    </label>
                </div>
            </fieldset>

            <div className="flex flex-col gap-2">
                <label htmlFor="studioName" className="text-sm font-semibold">
                    {isPersonal ? "Your name" : "Studio name"}
                </label>
                <input
                    id="studioName"
                    type="text"
                    autoFocus
                    autoComplete={isPersonal ? "name" : "organization"}
                    placeholder={
                        isPersonal
                            ? "e.g. Your Name Here"
                            : `e.g. ${STUDIO_EXAMPLES[profession?.code ?? ""] ?? "Your Studio"}`
                    }
                    className="input h-11 w-full border-base-300"
                    aria-invalid={!!error}
                    aria-describedby={error ? "studioName-error" : undefined}
                    {...nameField}
                />
                <FieldError
                    id="studioName-error"
                    message={error}
                    className="text-sm"
                />
                <div className="flex flex-col gap-1.5 rounded-xl bg-base-200 px-3 py-2">
                    <p className="text-sm break-all">
                        <span className="opacity-60">Your page: </span>
                        <span className="font-semibold">
                            {window.location.host}/{baseSlug || "your-name"}
                            {baseSlug && suffix && (
                                <span className="text-primary">-{suffix}</span>
                            )}
                        </span>
                    </p>
                </div>
                <p className="text-xs opacity-60">
                    A preview. The final address is confirmed when you create
                    the studio.
                </p>
            </div>
        </>
    );
}
