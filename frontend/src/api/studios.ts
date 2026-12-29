import { queryOptions } from "@tanstack/react-query";
import { getJson, NotFoundError, post, put } from "./client";
import { ContactsForm, type OnboardingForm, ServiceForm } from "./schemas";

export type NewStudio = {
    studioName: string;
    professionId: string;
    services: ServiceForm[];
    contacts: ContactsForm;
};
export function createStudio(studio: NewStudio): Promise<Response> {
    return post("/api/v1/studios", JSON.stringify(studio), "application/json");
}

export const studioThemes = ["FREYA", "SAGA", "IDUN", "EIR", "NOTT"] as const;
export type StudioTheme = (typeof studioThemes)[number];

export type Studio = {
    studioId: string;
    ownerId: string;
    professionId: string;
    slug: string;
    studioName: string;
    specialistName: string | null;
    phone: string | null;
    address: string | null;
    instagram: string | null;
    comesToClient: boolean | null;
    theme: StudioTheme;
};

export async function changeTheme(theme: StudioTheme): Promise<void> {
    const response = await put(
        "/api/v1/studios/theme",
        JSON.stringify({ theme }),
        "application/json",
    );
    if (!response.ok) throw new Error("Could not change the theme.");
}

/** Resolves to null when the user has not created a studio yet. */
export async function getStudio(): Promise<Studio | null> {
    try {
        return await getJson<Studio>("/api/v1/studios");
    } catch (error) {
        if (error instanceof NotFoundError) return null;
        throw error;
    }
}

/** The address the name would get; 409 when it is not available. */
export function findSlug({ studioName }: OnboardingForm): Promise<Response> {
    const params = new URLSearchParams({ studioName });
    return fetch(`/api/v1/studios/slug?${params}`);
}

export const studioQuery = queryOptions({
    queryKey: ["studio"],
    queryFn: getStudio,
});
