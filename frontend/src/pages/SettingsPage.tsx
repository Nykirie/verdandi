import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ExternalLink } from "lucide-react";
import { useState } from "react";
import { changeTheme, studioQuery, studioThemes } from "../api/studios";
import { LogoutButton } from "../components/LogoutButton";

const themeNames = {
    FREYA: "Freya",
    SAGA: "Saga",
    IDUN: "Idun",
    EIR: "Eir",
    NOTT: "Nott",
};

export function SettingsPage() {
    const queryClient = useQueryClient();
    const { data: studio } = useQuery(studioQuery);
    const [previewing, setPreviewing] = useState(true);
    const theme = useMutation({
        mutationFn: changeTheme,
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: studioQuery.queryKey }),
    });
    // the picked card stays marked while it is being saved
    const chosen = theme.isPending ? theme.variables : studio?.theme;

    return (
        <main className="flex w-full max-w-7xl flex-1 flex-col gap-8 lg:flex-row lg:items-start lg:gap-24 xl:gap-32">
            <div className="flex w-full max-w-2xl min-w-0 flex-1 flex-col gap-4 self-stretch">
                <h1>Settings</h1>
                <section className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-lg">Your public page</h2>
                        <p className="text-sm opacity-70">What clients see.</p>
                    </div>
                    {studio && (
                        <a
                            href={`/${studio.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn rounded-full border-base-300 btn-ghost btn-sm"
                        >
                            View page
                            <ExternalLink size={16} aria-hidden="true" />
                        </a>
                    )}
                </section>
                {studio && (
                    <fieldset className="flex max-w-2xl flex-col gap-3">
                        <legend className="mb-3 font-semibold">
                            Page theme
                        </legend>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                            {studioThemes.map((name) => (
                                <label key={name} className="relative">
                                    <input
                                        type="radio"
                                        name="theme"
                                        className="peer sr-only"
                                        checked={chosen === name}
                                        disabled={theme.isPending}
                                        onChange={() => theme.mutate(name)}
                                    />
                                    <span className="choice-card">
                                        {/* a small picture of the page in this theme */}
                                        <span
                                            data-theme={name}
                                            aria-hidden="true"
                                            className="flex w-full flex-col gap-1.5 rounded-xl border border-base-300 bg-(--bg) p-2"
                                        >
                                            <span className="h-3 rounded-full bg-primary" />
                                            <span className="h-6 rounded-md border border-base-300 bg-base-100" />
                                        </span>
                                        {themeNames[name]}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="choice-tick"
                                    >
                                        <Check size={12} />
                                    </span>
                                </label>
                            ))}
                        </div>
                        {theme.isError && (
                            <p role="alert" className="text-sm text-error">
                                Could not change the theme. Try again.
                            </p>
                        )}
                    </fieldset>
                )}
                <LogoutButton className="mt-auto w-full rounded-full border-base-300 bg-base-100 md:hidden" />
            </div>
            {studio && (
                <aside className="sticky top-8 w-64 shrink-0 max-lg:hidden xl:w-72">
                    {/* the button sits on top of what it opens, as in Services */}
                    <button
                        type="button"
                        className="btn h-10 w-full rounded-full border-base-300 btn-ghost sm:h-9"
                        aria-expanded={previewing}
                        onClick={() => setPreviewing(!previewing)}
                    >
                        {previewing ? "Hide preview" : "Preview your page"}
                    </button>
                    {previewing && (
                        <div className="relative mt-4 h-[max(20rem,calc(100dvh-13rem))] overflow-hidden rounded-[2rem] border-4 border-base-300 bg-base-100 shadow-md">
                            {/* the real page at a phone's width, scaled down to fit;
                        loaded again once another theme is saved */}
                            <iframe
                                key={studio.theme}
                                src={`/${studio.slug}`}
                                title="Preview of your page"
                                // styles only: the page needs no scripts or forms here
                                sandbox="allow-same-origin"
                                className="absolute top-0 left-0 h-[150%] w-[150%] origin-top-left scale-[calc(2/3)]"
                            />
                        </div>
                    )}
                </aside>
            )}
        </main>
    );
}
