import { post } from "./client";

export function register(email: string, password: string): Promise<Response> {
    return post(
        "/api/v1/auth/register",
        JSON.stringify({ email, password }),
        "application/json",
    );
}

// Spring Security's form login reads form fields, not JSON.
export function logIn(email: string, password: string): Promise<Response> {
    const form = new URLSearchParams({ email, password });
    return post(
        "/api/v1/auth/login",
        form,
        "application/x-www-form-urlencoded",
    );
}

export function logOut(): Promise<Response> {
    return post("/api/v1/auth/logout", "", "application/x-www-form-urlencoded");
}
