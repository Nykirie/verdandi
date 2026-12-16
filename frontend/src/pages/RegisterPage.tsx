import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { register } from "../api/api";
import { useForm } from "react-hook-form";
import { type RegisterForm, registerSchema } from "../api/schemas";
import { zodResolver } from "@hookform/resolvers/zod";

export function RegisterPage() {
    const navigate = useNavigate();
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
                navigate("/login", { state: { registered: true } });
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
        <main className="card w-full max-w-sm mx-auto mt-16">
            <h1>Create account</h1>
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
                    autoComplete="new-password"
                    {...field("password")}
                />
                {errors.password && (
                    <p className="error" role="alert">
                        {errors.password.message}
                    </p>
                )}

                <label htmlFor="confirmPassword">Repeat password</label>
                <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    {...field("confirmPassword")}
                />
                {errors.confirmPassword && (
                    <p className="error" role="alert">
                        {errors.confirmPassword.message}
                    </p>
                )}

                {formError && (
                    <p className="error" role="alert">
                        {formError}
                    </p>
                )}

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating…" : "Create account"}
                </button>
            </form>
            <p>
                Already have an account?{" "}
                <Link to="/login" className="link link-primary">
                    Login
                </Link>
            </p>
        </main>
    );
}
