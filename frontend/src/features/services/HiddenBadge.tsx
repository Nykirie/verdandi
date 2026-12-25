import { EyeOff } from "lucide-react";

/** Marks what clients do not see on the studio page. */
export function HiddenBadge() {
    return (
        <span className="badge shrink-0 gap-1.5 border-base-content bg-base-content text-xs font-semibold text-base-100">
            <EyeOff size={14} strokeWidth={1.75} aria-hidden />
            Hidden
        </span>
    );
}
