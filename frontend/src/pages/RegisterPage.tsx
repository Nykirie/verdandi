import { useState } from "react";
import { useNavigate } from "react-router";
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
        <>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <label htmlFor="email" className="text-sm font-semibold">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="input w-full"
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
                    autoComplete="new-password"
                    className="input w-full"
                    {...field("password")}
                />
                {errors.password && (
                    <p className="error" role="alert">
                        {errors.password.message}
                    </p>
                )}

                <label
                    htmlFor="confirmPassword"
                    className="mt-2 text-sm font-semibold"
                >
                    Repeat password
                </label>
                <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    className="input w-full"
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

                <button
                    type="submit"
                    className="btn mt-4 w-full rounded-full btn-primary"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Creating…" : "Create account"}
                </button>
            </form>
        </>
    );
}
