import { useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { type RegisterForm, registerSchema } from "../api/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { FieldError } from "../components/FieldError";
import { PasswordInput } from "../components/PasswordInput";
import { logIn, register } from "../api/auth";

export function RegisterPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [formError, setFormError] = useState("");
    const {
        register: field,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

    async function onSubmit(values: RegisterForm) {
        setFormError("");
        try {
            const response = await register(values.email, values.password);
            if (response.ok) {
                // Log in at once, so the next step (email check) needs no second form.
                const login = await logIn(values.email, values.password);
                if (login.ok) {
                    queryClient.clear();
                    navigate("/verify-email", { replace: true });
                } else {
                    navigate("/login", { state: { registered: true } });
                }
            } else if (response.status === 409) {
                setError("email", { message: "This email is already in use." });
            } else if (response.status === 400) {
                const body = await response.json();
                for (const e of body.fieldErrors) {
                    setError(e.field, { message: e.message });
                }
            } else {
                setFormError(
                    "Could not create the account. Check your details and try again.",
                );
            }
        } catch {
            setFormError("Cannot reach the server.");
        }
    }

    return (
        <>
            <form
                className="flex flex-col gap-2"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <label htmlFor="email" className="text-sm font-semibold">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="input h-11 w-full border-base-300"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    {...field("email")}
                />
                <FieldError id="email-error" message={errors.email?.message} />

                <label
                    htmlFor="password"
                    className="mt-3 text-sm font-semibold"
                >
                    Password
                </label>
                <PasswordInput
                    id="password"
                    autoComplete="new-password"
                    aria-invalid={!!errors.password}
                    aria-describedby={
                        errors.password ? "password-error" : undefined
                    }
                    {...field("password")}
                />
                <FieldError
                    id="password-error"
                    message={errors.password?.message}
                />

                <FieldError message={formError} />

                <button
                    type="submit"
                    className="btn mt-3 h-11 w-full rounded-full shadow-none btn-primary"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Creating…" : "Create account"}
                </button>
            </form>
        </>
    );
}
