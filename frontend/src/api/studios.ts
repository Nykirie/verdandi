import { getJson, post } from "./client";

export type Studio = {
    studioId: string;
    ownerId: string;
    professionId: string;
    slug: string;
    name: string;
};

export async function getStudios(): Promise<Studio[]> {
    return getJson<Studio[]>("/api/v1/studios");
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
