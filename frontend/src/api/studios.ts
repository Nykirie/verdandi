import { queryOptions } from "@tanstack/react-query";
import { getJson, NotFoundError, post } from "./client";

export type Studio = {
    studioId: string;
    ownerId: string;
    professionId: string;
    slug: string;
    studioName: string;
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
