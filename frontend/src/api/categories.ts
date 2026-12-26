import { queryOptions } from "@tanstack/react-query";
import { del, getJson, post, put } from "./client";

export type Category = {
    id: string;
    name: string;
    /** False when hidden from clients. */
    active: boolean;
};

const URL = "/api/v1/service-categories";

export function getCategories(): Promise<Category[]> {
    return getJson<Category[]>(URL);
}

export function createCategory(name: string): Promise<Response> {
    return post(URL, JSON.stringify({ name }), "application/json");
}

export function renameCategory(id: string, name: string): Promise<Response> {
    return put(`${URL}/${id}`, JSON.stringify({ name }), "application/json");
}

export function setCategoryVisibility(
    id: string,
    active: boolean,
): Promise<Response> {
    return put(
        `${URL}/${id}/visibility`,
        JSON.stringify({ isActive: active }),
        "application/json",
    );
}

export function removeCategory(id: string): Promise<Response> {
    return del(`${URL}/${id}`);
}

export function reorderCategories(categoryIds: string[]): Promise<Response> {
    return put(
        `${URL}/order`,
        JSON.stringify({ categoryIds }),
        "application/json",
    );
}

export const categoriesQuery = queryOptions({
    queryKey: ["service-categories"],
    queryFn: getCategories,
});
