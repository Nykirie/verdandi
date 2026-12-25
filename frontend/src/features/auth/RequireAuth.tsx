import { useQuery } from "@tanstack/react-query";
import { Navigate, Outlet } from "react-router";
import { UnauthorizedError } from "../../api/client";
import { getDashboard } from "../../api/dashboard";
import { LoadError, Loading } from "../../components/PageStatus";

/** Lets a page through only when the server says the user is logged in. */
export function RequireAuth() {
    const {
        data: dashboard,
        isPending,
        error,
    } = useQuery({ queryKey: ["dashboard"], queryFn: getDashboard });

    if (isPending) return <Loading />;
    if (error instanceof UnauthorizedError)
        return <Navigate to="/login" replace />;
    if (error) return <LoadError what="your account" />;
    return <Outlet context={dashboard} />;
}
