import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { logIn } from "../api/api";
import { LoginForm, loginSchema } from "../api/schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <label htmlFor="email" className="text-sm font-semibold">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="input w-full"
                    placeholder="you@example.com"
                    {...field("email")}
                />
                {errors.email && (
                    <p className="error" role="alert">
                        {errors.email.message}
                    </p>
                )}

                <label
                    htmlFor="password"
                    className="mt-2 text-sm font-semibold"
                >
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    className="input w-full"
                    {...field("password")}
                />
                {errors.password && (
                    <p className="error" role="alert">
                        {errors.password.message}
                    </p>
                )}

                {formError && (
                    <p className="error" role="alert">
                        {formError}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary mt-4 w-full rounded-full"
                >
                    {isSubmitting ? "Signing in…" : "Sign in"}
                </button>
            </form>
        </>
    );
}
