import { queryOptions } from "@tanstack/react-query";
import { getJson, NotFoundError, post, put } from "./client";
import { ContactsForm } from "./schemas";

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
};

/** Resolves to null when the user has not created a studio yet. */
export async function getStudio(): Promise<Studio | null> {
    try {
        return await getJson<Studio>("/api/v1/studios");
    } catch (error) {
        if (error instanceof NotFoundError) return null;
        throw error;
    }
}

export function createStudio(
    studioName: string,
    professionId: string,
    personalName: boolean,
): Promise<Response> {
    return post(
        "/api/v1/studios",
        JSON.stringify({ studioName, professionId, personalName }),
        "application/json",
    );
}

export const studioQuery = queryOptions({
    queryKey: ["studio"],
    queryFn: getStudio,
});

export function updateContacts(contacts: ContactsForm): Promise<Response> {
    return put(
        "/api/v1/studios/contacts",
        JSON.stringify(contacts),
        "application/json",
    );
}
