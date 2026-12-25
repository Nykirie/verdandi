/** Shown in the middle of the page while it has nothing else to show. */
export function Loading() {
    return (
        <p className="flex min-h-[70dvh] w-full items-center justify-center opacity-70">
            Loading…
        </p>
    );
}

/** A page that could not load, for example while the server is restarting. */
export function LoadError({ what }: { what: string }) {
    return (
        <div
            role="alert"
            className="flex min-h-[70dvh] w-full flex-col items-center justify-center gap-3 px-6 text-center"
        >
            <h1>Cannot load {what}</h1>
            <p className="opacity-70">Please try again in a moment.</p>
            <button
                type="button"
                className="btn mt-2 rounded-full px-8 shadow-none btn-primary"
                onClick={() => window.location.reload()}
            >
                Try again
            </button>
        </div>
    );
}
