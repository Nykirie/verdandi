import {NavLink, Outlet, useOutletContext} from "react-router";
import type {Dashboard} from "../api/api";

export function Layout() {
    // the user comes from RequireAuth; pass it on to the pages
    const dashboard = useOutletContext<Dashboard>();

    return (
        <>
            <nav>
                <NavLink to="/" end>
                    Today
                </NavLink>
                <NavLink to="/calendar">Calendar</NavLink>
                <NavLink to="/services">Services</NavLink>
                <NavLink to="/settings">Settings</NavLink>
            </nav>
            <Outlet context={dashboard} />
        </>
    );
}
