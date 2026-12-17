function readCookie(name: string): string | undefined {
    const entry = document.cookie
        .split("; ")
        .find((c) => c.startsWith(`${name}=`));
    return entry && decodeURIComponent(entry.slice(name.length + 1));
}

async function csrfToken(): Promise<string> {
    if (!readCookie("XSRF-TOKEN")) {
        // Any request to the backend makes Spring Security set the cookie.
        await fetch("/api/v1/auth/csrf", { redirect: "manual" });
    }
    return readCookie("XSRF-TOKEN") ?? "";
}

async function post(
    url: string,
    body: BodyInit,
    contentType: string,
): Promise<Response> {
    return fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": contentType,
            "X-XSRF-TOKEN": await csrfToken(),
        },
        body,
        redirect: "manual",
    });
}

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

export class UnauthorizedError extends Error {}

export type Dashboard = { email: string; role: string };

export async function getDashboard(): Promise<Dashboard> {
    const response = await fetch("/api/v1/dashboard");
    if (response.status === 401) throw new UnauthorizedError();
    if (!response.ok) throw new Error("Something went wrong.");
    return response.json();
}
