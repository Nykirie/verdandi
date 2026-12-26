import { useState } from "react";
import type { Category } from "../../api/categories";
import type { OfferedService } from "../../api/services";
import type { Studio } from "../../api/studios";
import { groupServices, priceLabel } from "./serviceList";

type Props = {
    studio: Studio;
    categories: Category[];
    services: OfferedService[];
    open: boolean;
    onToggle: () => void;
};

/** Roughly what a client will find on the studio page, with the page's address. */
export function StudioPreview({
    studio,
    categories,
    services,
    open,
    onToggle,
}: Props) {
    const [copied, setCopied] = useState("");
    const address = `${window.location.host}/${studio.slug}`;

    const hidden = new Set(
        categories.filter((c) => !c.active).map((c) => c.id),
    );
    const visible = services.filter(
        (s) => s.active && !(s.categoryId && hidden.has(s.categoryId)),
    );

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
                onClick={onToggle}
            >
                {open ? "Hide preview" : "Preview your page"}
            </button>

            {open && (
                <div className="mt-4">
                    {/* framed like a phone, which is where clients will open it */}
                    <div className="overflow-hidden rounded-[2rem] border-4 border-base-300 bg-base-100 shadow-md">
                        <p className="bg-primary px-5 py-4 text-center text-base leading-snug font-semibold text-balance text-primary-content">
                            {studio.studioName}
                        </p>
                        {/* a long list scrolls inside the phone, without dragging the page along.
                        Focusable so the keyboard can scroll it */}
                        <div
                            className="max-h-[max(16rem,calc(100dvh-22rem))] min-h-64 [scrollbar-width:thin] [scrollbar-gutter:stable_both-edges] overflow-y-auto overscroll-contain px-4 pt-2 pb-6"
                            tabIndex={0}
                            role="region"
                            aria-label="Services on your page"
                        >
                            {groupServices(categories, visible)
                                .filter((group) => group.items.length > 0)
                                .map(({ category, items }) => (
                                    <section
                                        key={category?.id ?? "other"}
                                        className="mt-5"
                                    >
                                        {categories.length > 0 && (
                                            <p className="border-b border-base-300 pb-1 text-xs font-semibold tracking-wide text-primary uppercase">
                                                {category?.name ??
                                                    "More services"}
                                            </p>
                                        )}
                                        <ul>
                                            {items.map((service) => (
                                                <li
                                                    key={service.id}
                                                    className="flex items-start justify-between gap-3 py-2.5"
                                                >
                                                    <span>
                                                        <span className="block text-sm font-semibold">
                                                            {service.name}
                                                        </span>
                                                        <span className="block text-xs opacity-70">
                                                            {
                                                                service.durationMin
                                                            }{" "}
                                                            min
                                                        </span>
                                                    </span>
                                                    <span className="shrink-0 text-sm font-bold tabular-nums">
                                                        {priceLabel(
                                                            service.price,
                                                        )}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                ))}
                        </div>
                    </div>

                    <div className="mt-4 flex flex-col items-center gap-1 text-center">
                        <p
                            className="max-w-full truncate text-sm"
                            title={address}
                        >
                            {address}
                        </p>
                        <button
                            type="button"
                            className="btn rounded-full border-base-300 btn-ghost btn-sm"
                            onClick={copy}
                        >
                            Copy link
                        </button>
                        <p className="text-xs opacity-70" role="status">
                            {copied || "Not live yet. This is a preview."}
                        </p>
                    </div>
                </div>
            )}
        </aside>
    );
}
