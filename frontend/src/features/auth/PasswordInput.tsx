import { type ComponentProps, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordInput(props: ComponentProps<"input">) {
    const [visible, setVisible] = useState(false);
    const Icon = visible ? EyeOff : Eye;

    return (
        <div className="relative">
            <input
                {...props}
                type={visible ? "text" : "password"}
                className="input h-11 w-full border-base-300 pr-11"
            />
            <div className="absolute inset-y-0 right-0 z-10 flex">
                <div
                    className="tooltip"
                    data-tip={visible ? "Hide password" : "Show password"}
                >
                    <button
                        type="button"
                        onClick={() => setVisible(!visible)}
                        aria-label={visible ? "Hide password" : "Show password"}
                        className="flex h-full w-11 cursor-pointer items-center justify-center opacity-60"
                    >
                        <Icon size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}
