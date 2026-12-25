import { type QueryKey, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

/** An action answers with what went wrong, or with nothing. */
type Action = () => Promise<string | undefined>;

/**
 * Talks to the server and keeps the message to show when that fails. The queries in
 * {@code refresh} are read again afterwards, so the screen shows what the server has.
 */
export function useServerAction(refresh: QueryKey[] = []) {
    const [error, setError] = useState("");
    const queryClient = useQueryClient();

    /** True when nothing went wrong. */
    async function run(action: Action): Promise<boolean> {
        setError("");
        let problem: string | undefined;
        try {
            problem = await action();
        } catch {
            problem = "Cannot reach the server.";
        }
        if (problem) setError(problem);
        for (const queryKey of refresh) {
            await queryClient.invalidateQueries({ queryKey });
        }
        return !problem;
    }

    return { error, setError, run };
}

/** For a request where any failure has the same message. */
export async function expectOk(request: Promise<Response>, message: string) {
    return (await request).ok ? undefined : message;
}
