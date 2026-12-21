import { getJson } from "./client";

export type Dashboard = { email: string; role: string };

export async function getDashboard(): Promise<Dashboard> {
    return getJson<Dashboard>("/api/v1/dashboard");
}
