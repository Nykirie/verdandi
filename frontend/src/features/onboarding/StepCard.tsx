import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

/** The frame shared by the steps after the first one. */
export function StepCard({
    step,
    title,
    hint,
    busy = false,
    onBack,
    children,
}: {
    step: number;
    title: string;
    hint: string;
    busy?: boolean;
    onBack: () => void;
    children: ReactNode;
}) {
    return (
        <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-6 py-10">
            <p className="brand text-center text-primary">Verdandi</p>

            <div className="mt-6 rounded-3xl border border-base-200 bg-base-100 p-6 shadow-sm sm:p-8">
                <button
                    type="button"
                    className="btn -ml-2 gap-1 rounded-full btn-ghost btn-sm"
                    disabled={busy}
                    onClick={onBack}
                >
                    <ChevronLeft size={16} aria-hidden />
                    Back
                </button>
                <p className="text-center text-xs font-semibold tracking-wide uppercase opacity-60">
                    Step {step} of 4
                </p>
                <h1 className="mt-1 text-center text-3xl">{title}</h1>
                <p className="mt-2 text-center text-sm whitespace-pre-line opacity-70">
                    {hint}
                </p>
                {children}
            </div>
        </main>
    );
}
