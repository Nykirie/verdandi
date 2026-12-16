import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { logOut } from "../api/api";
import { LogOut } from "lucide-react";

async function handleLogout() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const response = await logOut();
    if (response.ok) {
        // otherwise the next user would see the old "dashboard" from the cache
        queryClient.clear();
        navigate("/login", { replace: true });
    }
}

export function LogoutButton({ className }: { className: string }) {
    // тук премести от Layout: queryClient, navigate и handleLogout
    return (
        <button onClick={handleLogout} className={`btn btn-ghost ${className}`}>
            <LogOut size={20} /> Log out
        </button>
    );
}
