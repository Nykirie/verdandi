import { z } from "zod";

export const registerSchema = z.object({
    email: z.email("Enter a valid email."),
    password: z
        .string()
        .min(10, "At least 10 characters.")
        .max(72, "At most 72 characters."),
});
export type RegisterForm = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
    email: z.email("Enter a valid email."),
    password: z.string().min(1, "Enter your password."),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const onboardingSchema = z.object({
    studioName: z
        .string()
        .trim()
        .min(1, "Enter a name.")
        .max(100, "At most 100 characters."),
    professionId: z.string().min(1, "Choose a profession."),
    nameKind: z.enum(["studio", "personal"]),
});
export type OnboardingForm = z.infer<typeof onboardingSchema>;
