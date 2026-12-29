import { useState } from "react";

type Props = {
    slug: string;
    /** The page is loaded again when this changes. */
    version: string | number;
    /** The height of the phone and of the browser window. */
    className: string;
};

const views = [
    { id: "phone", label: "Phone" },
    { id: "browser", label: "Browser" },
] as const;

/** The real public page, the way clients open it: on a phone or in a browser. */
export function PagePreview({ slug, version, className }: Props) {
    const [view, setView] = useState<(typeof views)[number]["id"]>("phone");

    // drawn at the width of the device and scaled down to fit
    const page = (scale: string) => (
        <iframe
            key={version}
            src={`/${slug}`}
            title="Preview of your page"
            // styles only: the page needs no scripts or forms here
            sandbox="allow-same-origin"
            className={`absolute top-0 left-0 origin-top-left ${scale}`}
        />
    );

    return (
        <div className="flex flex-col gap-2">
            <div
                className="flex rounded-field bg-base-200 p-0.5"
                role="group"
                aria-label="Preview as"
            >
                {views.map(({ id, label }) => (
                    <button
                        key={id}
                        type="button"
                        className={`btn h-7 min-h-0 flex-1 border-0 text-xs shadow-none ${view === id ? "bg-base-100 font-semibold" : "bg-transparent font-normal"}`}
                        aria-pressed={view === id}
                        onClick={() => setView(id)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {view === "phone" ? (
                // silver edge, lighter body
                <div
                    className={`rounded-[2.75rem] bg-base-300 p-0.5 shadow-lg ${className}`}
                >
                    <div className="flex h-full flex-col rounded-[2.65rem] bg-base-200 p-2">
                        {/* the speaker, above the page so it covers nothing */}
                        <span
                            aria-hidden="true"
                            className="mx-auto mb-2 h-1.5 w-14 shrink-0 rounded-full bg-base-content/25"
                        />
                        <div className="relative flex-1 overflow-hidden rounded-[2.1rem] bg-base-100">
                            {page("h-[150%] w-[150%] scale-[calc(2/3)]")}
                        </div>
                    </div>
                </div>
            ) : (
                <div
                    className={`flex flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-lg ${className}`}
                >
                    {/* the dots of a window; the address is written under the preview */}
                    <div
                        aria-hidden="true"
                        className="flex gap-1.5 border-b border-base-300 bg-base-200 px-3 py-2.5"
                    >
                        {[1, 2, 3].map((dot) => (
                            <span
                                key={dot}
                                className="size-2 rounded-full bg-base-content/25"
                            />
                        ))}
                    </div>
                    <div className="relative flex-1 overflow-hidden">
                        {page("h-[300%] w-[300%] scale-[calc(1/3)]")}
                    </div>
                </div>
            )}
        </div>
    );
}
