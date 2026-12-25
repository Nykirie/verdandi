import { vi } from "vitest";
import type { Category } from "../api/categories";
import type { OfferedService } from "../api/services";

export type Sent = { method: string; url: string; body?: unknown };

function readBody(body: BodyInit | null | undefined): unknown {
    if (body instanceof URLSearchParams) return Object.fromEntries(body);
    return body ? JSON.parse(String(body)) : undefined;
}

export function service(
    id: string,
    name: string,
    categoryId: string | null,
    active = true,
): OfferedService {
    return {
        id,
        name,
        categoryId,
        active,
        durationMin: 60,
        bufferMin: 0,
        price: 10,
        sortOrder: 0,
    };
}

/**
 * Stands in for the backend: answers the reads from the given data and records every write.
 * A write answers 204 unless {@code answer} gives another status or a whole response.
 * {@code overrides} replaces reads; a number there is an error status.
 */
export function fakeApi(
    categories: Category[],
    services: OfferedService[],
    answer: (request: Sent) => number | Response = () => 204,
    overrides: Record<string, unknown> = {},
) {
    const sent: Sent[] = [];
    const reads: Record<string, unknown> = {
        "/api/v1/service-categories": categories,
        "/api/v1/services": services,
        "/api/v1/studios": {
            studioId: "studio",
            ownerId: "owner",
            professionId: "trainer",
            slug: "test-studio",
            name: "Test Studio",
        },
        "/api/v1/professions": [],
        ...overrides,
    };
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
        if (!init?.method) {
            const read = reads[url];
            return typeof read === "number"
                ? new Response(null, { status: read })
                : Response.json(read);
        }
        const request: Sent = {
            method: init.method,
            url,
            body: readBody(init.body),
        };
        sent.push(request);
        const result = answer(request);
        return typeof result === "number"
            ? new Response(null, { status: result })
            : result;
    });
    return sent;
}
