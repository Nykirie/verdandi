import { useEffect, useState } from "react";

// the unfinished onboarding survives a reload and goes away with the tab
const PREFIX = "onboarding.";

/** useState that is also kept in sessionStorage. */
export function useDraftState<T>(name: string, initial: T) {
    const [value, setValue] = useState<T>(() => {
        const saved = sessionStorage.getItem(PREFIX + name);
        return saved === null ? initial : (JSON.parse(saved) as T);
    });

    useEffect(() => {
        if (value !== undefined)
            sessionStorage.setItem(PREFIX + name, JSON.stringify(value));
        else sessionStorage.removeItem(PREFIX + name);
    }, [name, value]);

    return [value, setValue] as const;
}

export function clearDraft() {
    Object.keys(sessionStorage)
        .filter((key) => key.startsWith(PREFIX))
        .forEach((key) => sessionStorage.removeItem(key));
}
