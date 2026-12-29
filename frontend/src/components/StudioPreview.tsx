import { ExternalLink } from "lucide-react";
import { useState } from "react";
import type { Studio } from "../api/studios";
import { PagePreview } from "./PagePreview";

type Props = {
    studio: Studio;
    /** Changes when what the page shows does, so it is loaded again. */
    version: string;
};

/** The column with what a client will find on the studio page, and the page's address. */
export function StudioPreview({ studio, version }: Props) {
    const [open, setOpen] = useState(true);
    const [copied, setCopied] = useState("");
    const address = `${window.location.host}/${studio.slug}`;

    async function copy() {
        try {
            await navigator.clipboard.writeText(
                `${window.location.origin}/${studio.slug}`,
            );
            setCopied("Copied");
        } catch {
            setCopied("Could not copy");
        }
    }

    return (
        <aside
            aria-label="Your page"
            className="sticky top-8 w-64 shrink-0 max-lg:hidden xl:w-72"
        >
            {/* the button sits on top of what it opens */}
            <button
                type="button"
                className="btn h-10 w-full rounded-full border-base-300 btn-ghost sm:h-9"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
            >
                {open ? "Hide preview" : "Preview your page"}
            </button>

            {open && (
                <div className="mt-4">
                    <PagePreview
                        slug={studio.slug}
                        version={version}
                        className="h-[min(36rem,max(20rem,calc(100dvh-21.5rem)))]"
                    />

                    <div className="mt-4 flex flex-col items-center gap-1 text-center">
                        <p
                            className="max-w-full truncate text-sm"
                            title={address}
                        >
                            {address}
                        </p>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                className="btn rounded-full border-base-300 btn-ghost btn-sm"
                                onClick={copy}
                            >
                                Copy link
                            </button>
                            <a
                                href={`/${studio.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="btn rounded-full border-base-300 btn-ghost btn-sm"
                            >
                                View page
                                <ExternalLink size={14} aria-hidden="true" />
                            </a>
                        </div>
                        <p className="text-xs opacity-70" role="status">
                            {copied || "Not live yet. This is a preview."}
                        </p>
                    </div>
                </div>
            )}
        </aside>
    );
}
