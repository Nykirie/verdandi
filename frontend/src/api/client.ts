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

export class UnauthorizedError extends Error {}

export async function getJson<T>(url: string): Promise<T> {
    const response = await fetch(url);
    if (response.status === 401) throw new UnauthorizedError();
    if (!response.ok) throw new Error("Something went wrong.");
    return response.json();
}
export async function post(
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
