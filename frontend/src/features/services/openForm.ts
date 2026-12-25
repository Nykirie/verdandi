import { createContext, use } from "react";

/** The key of the one form open on the page, so that opening another closes it. */
export const OpenFormContext = createContext<
    [string | null, (update: (current: string | null) => string | null) => void]
>([null, () => {}]);

export function useOpenForm(key: string) {
    const [current, update] = use(OpenFormContext);
    return {
        isOpen: current === key,
        open: () => update(() => key),
        // a form that finishes saving late must not close the one opened after it
        close: () => update((now) => (now === key ? null : now)),
    };
}
