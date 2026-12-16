import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useOutletContext } from "react-router";
import { logOut, type Dashboard } from "../api/api";

export function DashboardPage() {
    const dashboard = useOutletContext<Dashboard>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    async function handleLogout() {
        const response = await logOut();
        if (response.ok) {
            // otherwise the next user would see the old "dashboard" from the cache
            queryClient.clear();
            navigate("/login", { replace: true });
        }
    }

    return (
        <main className="card">
            <h1>Hello {dashboard.email}</h1>
            <button onClick={handleLogout}>Log out</button>
        </main>
    );
}
