import { NavLink, Outlet, useOutletContext } from "react-router";
import type { Dashboard } from "../api/api";
import { CalendarDays, House, List, Settings } from "lucide-react";
import { LogoutButton } from "./LogoutButton";

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `btn h-auto flex-col py-2 text-xs md:flex-row md:justify-start md:text-sm
    ${isActive ? "btn-primary" : "btn-ghost"}`;

export function Layout() {
    // the user comes from RequireAuth; pass it on to the pages
    const dashboard = useOutletContext<Dashboard>();

    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            <nav className="order-last flex justify-around border-t border-base-300 p-2 md:order-first md:w-56 md:flex-col md:justify-start md:gap-2 md:border-t-0 md:border-r md:p-4">
                <p className="brand mb-4 hidden text-primary md:block">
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
                <LogoutButton className="hidden justify-start md:mt-auto md:flex" />
            </nav>
            <div className="flex-1 p-8">
                <Outlet context={dashboard} />
            </div>
        </div>
    );
}
