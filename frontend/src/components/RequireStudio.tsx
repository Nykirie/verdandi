import { useQuery } from "@tanstack/react-query";
import { Navigate, Outlet, useOutletContext } from "react-router";
import { Dashboard } from "../api/dashboard";
import { getStudios } from "../api/studios";
import { UnauthorizedError } from "../api/client";

/** Lets a page through only when the server says the user has a studio. */
export function RequireStudio() {
    const dashboard = useOutletContext<Dashboard>();
    const {
        data: studios,
        isPending,
        error,
    } = useQuery({ queryKey: ["studios"], queryFn: getStudios });

    if (isPending) return <p>Loading…</p>;
    if (error instanceof UnauthorizedError)
        return <Navigate to="/login" replace />;
    if (error)
        return <p role="alert">Cannot load your studios. Please try again.</p>;
    if (studios.length === 0) return <Navigate to="/onboarding" replace />;

    return <Outlet context={dashboard} />;
}
