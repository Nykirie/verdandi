import { queryOptions } from "@tanstack/react-query";
import { getJson } from "./client";

export type Profession = {
    professionId: string;
    code: string;
    name: string;
    isActive: boolean;
};

export async function getProfessions(): Promise<Profession[]> {
    return getJson<Profession[]>("/api/v1/professions");
}

export const professionsQuery = queryOptions({
    queryKey: ["professions"],
    queryFn: getProfessions,
});
