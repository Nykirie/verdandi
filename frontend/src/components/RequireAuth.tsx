import { useQuery } from "@tanstack/react-query";
import { Navigate, Outlet } from "react-router";
import { UnauthorizedError } from "../api/client";
import { getDashboard } from "../api/dashboard";

/** Lets a page through only when the server says the user is logged in. */
export function RequireAuth() {
    const {
        data: dashboard,
        isPending,
        error,
    } = useQuery({ queryKey: ["dashboard"], queryFn: getDashboard });

    if (isPending) return <p>Loading…</p>;
    if (error instanceof UnauthorizedError)
        return <Navigate to="/login" replace />;
    if (error)
        return <p role="alert">Cannot load your account. Please try again.</p>;
    return <Outlet context={dashboard} />;
}
