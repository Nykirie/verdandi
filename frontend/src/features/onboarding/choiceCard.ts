// a hidden radio followed by a card that shows whether it is chosen
export const cardClass =
    "flex h-full cursor-pointer flex-col items-center gap-2 rounded-2xl border border-base-300 bg-base-100 p-3 text-center text-sm transition peer-checked:border-primary peer-checked:bg-base-200 peer-checked:text-primary peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:border-primary";

export const tickClass =
    "pointer-events-none absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-content opacity-0 transition peer-checked:opacity-100";
