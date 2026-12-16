import { NavLink, Outlet, useOutletContext } from "react-router";
import type { Dashboard } from "../api/api";
import { CalendarDays, House, List, Settings } from "lucide-react";

const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? "btn btn-primary justify-start" : "btn btn-ghost justify-start";

export function Layout() {
    // the user comes from RequireAuth; pass it on to the pages
    const dashboard = useOutletContext<Dashboard>();

    return (
        <div className="flex min-h-screen">
            <nav className="flex w-56 flex-col gap-2 border-r border-base-300 p-4">
                <p className="mb-4 text-2xl font-semibold text-primary">
                    Verdandi
                </p>
                <NavLink to="/" end className={linkClass}>
                    <House size={20} /> Today
                </NavLink>
                <NavLink to="/calendar" className={linkClass}>
                    <CalendarDays size={20} /> Calendar
                </NavLink>
                <NavLink to="/services" className={linkClass}>
                    <List size={20} /> Services
                </NavLink>
                <NavLink to="/settings" className={linkClass}>
                    <Settings size={20} />
                    Settings
                </NavLink>
            </nav>
            <div className="flex-1 p-8">
                <Outlet context={dashboard} />
            </div>
        </div>
    );
}
