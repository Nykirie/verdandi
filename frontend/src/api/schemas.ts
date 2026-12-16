import { z } from "zod";

export const registerSchema = z
    .object({
        email: z.email("Enter a valid email."),
        password: z
            .string()
            .min(10, "At least 10 characters.")
            .max(72, "At most 72 characters."),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    });
export type RegisterForm = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
    email: z.email("Enter a valid email."),
    password: z.string().min(1, "Enter your password."),
});
export type LoginForm = z.infer<typeof loginSchema>;
