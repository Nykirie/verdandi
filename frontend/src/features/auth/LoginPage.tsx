import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { LoginForm, loginSchema } from "../../api/schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FieldError } from "../../components/FieldError";
import { PasswordInput } from "./PasswordInput";
import { logIn } from "../../api/auth";
import { useServerAction } from "../../lib/useServerAction";

export function LoginPage() {
    const justRegistered = useLocation().state?.registered === true;

    const { error: formError, run } = useServerAction();
    const {
        register: field,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    async function onSubmit(values: LoginForm) {
        await run(async () => {
            const response = await logIn(values.email, values.password);
            if (response.status === 401) return "Wrong email or password.";
            if (!response.ok) return "Something went wrong. Please try again.";
            // forget the failed "dashboard" answer from before the login
            queryClient.clear();
            navigate("/", { replace: true });
        });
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
