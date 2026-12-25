import { vi } from "vitest";
import type { Category } from "../api/categories";
import type { OfferedService } from "../api/services";

export type Sent = { method: string; url: string; body?: unknown };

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
 * A write answers 204 unless {@code statusOf} says otherwise.
 */
export function fakeApi(
    categories: Category[],
    services: OfferedService[],
    statusOf: (request: Sent) => number = () => 204,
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
    };
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
        if (!init?.method) return Response.json(reads[url]);
        const request: Sent = {
            method: init.method,
            url,
            body: init.body ? JSON.parse(String(init.body)) : undefined,
        };
        sent.push(request);
        return new Response(null, { status: statusOf(request) });
    });
    return sent;
}
