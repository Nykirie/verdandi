import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { LogOut } from "lucide-react";
import { logOut } from "../api/auth";
import { clearDraft } from "../lib/onboardingDraft";

export function LogoutButton({ className }: { className: string }) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    async function handleLogout() {
        const response = await logOut();
        if (response.ok) {
            // otherwise the next user would see the old "dashboard" from the cache
            queryClient.clear();
            clearDraft();
            navigate("/login", { replace: true });
        }
    }

    return (
        <button onClick={handleLogout} className={`btn btn-ghost ${className}`}>
            <LogOut size={18} strokeWidth={1.5} /> Log out
        </button>
    );
}
