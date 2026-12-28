import type { UseFormRegisterReturn } from "react-hook-form";
import type { Profession } from "../../api/professions";
import { FieldError } from "../../components/FieldError";
import { previewSlug } from "./previewSlug";

const STUDIO_EXAMPLES: Record<string, string> = {
    NAILS: "Your Nails Salon",
    HAIR: "Your Hair Salon",
    BARBER: "Your Barbershop",
    BEAUTY: "Your Beauty Studio",
    MASSAGE: "Your Massage Studio",
    FITNESS: "Your Fitness coach",
};
type Props = {
    profession?: Profession;
    name: string;
    error?: string;
    nameField: UseFormRegisterReturn;
};

/** The studio's name, and a preview of the address it gives. */
export function PageNameFields({ profession, name, error, nameField }: Props) {
    const slug = previewSlug(name);

    return (
        <div className="flex flex-col gap-2">
            <label
                htmlFor="studioName"
                className="required-mark text-sm font-semibold"
            >
                Studio name
            </label>
            <input
                id="studioName"
                type="text"
                autoFocus
                required
                autoComplete="organization"
                placeholder={`e.g. ${STUDIO_EXAMPLES[profession?.code ?? ""] ?? "Your Studio"}`}
                className="input h-11 w-full border-base-300 aria-invalid:border-error"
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
                        {`${window.location.host}/${slug || "your-studio"}`}
                    </span>
                </p>
            </div>
            <p className="text-xs opacity-60">
                This is just a preview. The final address is confirmed when you
                create the studio.
            </p>
        </div>
    );
}
