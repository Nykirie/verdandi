import { queryOptions } from "@tanstack/react-query";
import { del, getJson, post, put } from "./client";
import { ServiceForm } from "./schemas";

export type OfferedService = ServiceForm & {
    id: string;
    active: boolean;
    sortOrder: number;
};

export function getServices(): Promise<OfferedService[]> {
    return getJson<OfferedService[]>("/api/v1/services");
}

export function createService(service: ServiceForm): Promise<Response> {
    return post(
        "/api/v1/services",
        JSON.stringify(service),
        "application/json",
    );
}

export function updateService(
    id: string,
    service: ServiceForm,
): Promise<Response> {
    return put(
        `/api/v1/services/${id}`,
        JSON.stringify(service),
        "application/json",
    );
}

export function setServiceVisibility(
    id: string,
    active: boolean,
): Promise<Response> {
    return put(
        `/api/v1/services/${id}/visibility`,
        JSON.stringify({ isActive: active }),
        "application/json",
    );
}

export function removeService(id: string): Promise<Response> {
    return del(`/api/v1/services/${id}`);
}

export function reorderServices(
    services: { serviceId: string; categoryId: string | null }[],
): Promise<Response> {
    return put(
        "/api/v1/services/order",
        JSON.stringify({ services }),
        "application/json",
    );
}

export const servicesQuery = queryOptions({
    queryKey: ["services"],
    queryFn: getServices,
});

export type ServiceTemplate = {
    id: string;
    name: string;
    durationMin: number;
    price: number;
};

export function getServiceTemplates(
    professionId: string,
): Promise<ServiceTemplate[]> {
    return getJson<ServiceTemplate[]>(
        `/api/v1/service-templates?professionId=${professionId}`,
    );
}
