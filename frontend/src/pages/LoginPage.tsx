import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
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
        <main className="card w-full max-w-sm mx-auto mt-16">
            <h1>Log in</h1>
            {justRegistered && (
                <p className="success">Account created. You can log in now.</p>
            )}
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    {...field("email")}
                />
                {errors.email && (
                    <p className="error" role="alert">
                        {errors.email.message}
                    </p>
                )}

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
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

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Logging in…" : "Log in"}
                </button>
            </form>
            <p>
                No account?{" "}
                <Link to="/register" className="link link-primary">
                    Create one
                </Link>
            </p>
        </main>
    );
}
