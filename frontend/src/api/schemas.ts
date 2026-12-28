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
});
export type OnboardingForm = z.infer<typeof onboardingSchema>;

export const categorySchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Enter a name.")
        .max(50, "At most 50 characters."),
});
export type CategoryNameForm = z.infer<typeof categorySchema>;

export const serviceSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Enter a name.")
        .max(100, "At most 100 characters."),
    // both optional; the server sends null when there is none
    categoryId: z.string().nullish(),
    description: z.string().max(500, "At most 500 characters.").nullish(),
    durationMin: z
        .number("Enter the duration.")
        .int("Whole minutes only.")
        .positive("At least 1 minute."),
    bufferMin: z
        .number("Enter the break, or 0.")
        .int("Whole minutes only.")
        .nonnegative("Cannot be negative."),
    price: z
        .number("Enter a price, or 0.")
        .nonnegative("Cannot be negative.")
        .max(99999999.99, "The price is too high.")
        .multipleOf(0.01, "At most 2 decimals."),
});
export type ServiceForm = z.infer<typeof serviceSchema>;

export const sampleServicesSchema = z.object({
    services: z.array(
        serviceSchema.extend({
            selected: z.boolean(),
        }),
    ),
});
export type SampleServicesForm = z.infer<typeof sampleServicesSchema>;

export const contactsSchema = z.object({
    specialistName: z
        .string()
        .trim()
        .min(1, "Enter a name.")
        .max(100, "At most 100 characters."),
    phone: z.string().trim().min(1, "Enter your phone."),
    address: z.string().nullish(),
    instagram: z.string().nullish(),
    comesToClient: z.boolean(),
});
export type ContactsForm = z.infer<typeof contactsSchema>;

// the onboarding asks for the contacts on two steps
export const personSchema = contactsSchema.pick({
    specialistName: true,
    phone: true,
    instagram: true,
});
export type PersonForm = z.infer<typeof personSchema>;

export const workplaceSchema = contactsSchema.pick({
    address: true,
    comesToClient: true,
});
export type WorkplaceForm = z.infer<typeof workplaceSchema>;
