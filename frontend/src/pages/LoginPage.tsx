import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { LoginForm, loginSchema } from "../api/schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FieldError } from "../components/FieldError";
import { PasswordInput } from "../components/PasswordInput";
import { logIn } from "../api/auth";

export function LoginPage() {
    const justRegistered = useLocation().state?.registered === true;

    const [formError, setFormError] = useState("");
    const {
        register: field,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    async function onSubmit(values: LoginForm) {
        setFormError("");

        try {
            const response = await logIn(values.email, values.password);
            if (response.ok) {
                // forget the failed "dashboard" answer from before the login
                queryClient.clear();
                navigate("/", { replace: true });
            } else if (response.status === 401) {
                setFormError("Wrong email or password.");
            } else {
                setFormError("Something went wrong. Please try again.");
            }
        } catch {
            setFormError("Cannot reach the server.");
        }
    }

    return (
        <>
            {justRegistered && (
                <p className="success mb-4">
                    Account created. You can log in now.
                </p>
            )}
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
                    placeholder="you@example.com"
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
                    autoComplete="current-password"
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
                    disabled={isSubmitting}
                    className="btn mt-3 h-11 w-full rounded-full shadow-none btn-primary"
                >
                    {isSubmitting ? "Signing in…" : "Sign in"}
                </button>
            </form>
        </>
    );
}
