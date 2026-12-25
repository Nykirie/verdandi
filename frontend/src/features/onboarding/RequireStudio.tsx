import { Navigate, Outlet, useOutletContext } from "react-router";
import { Dashboard } from "../../api/dashboard";
import { useQuery } from "@tanstack/react-query";
import { studioQuery } from "../../api/studios";
import { UnauthorizedError } from "../../api/client";
import { LoadError, Loading } from "../../components/PageStatus";

/** Lets a page through only when the server says the user has a studio. */
export function RequireStudio() {
    const dashboard = useOutletContext<Dashboard>();
    const { data: studio, isPending, error } = useQuery(studioQuery);

    if (isPending) return <Loading />;
    if (error instanceof UnauthorizedError)
        return <Navigate to="/login" replace />;
    if (error) return <LoadError what="your studio" />;
    if (!studio) return <Navigate to="/onboarding" replace />;

    return <Outlet context={dashboard} />;
}
