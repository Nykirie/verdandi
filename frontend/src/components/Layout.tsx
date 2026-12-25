import { NavLink, Outlet, useOutletContext } from "react-router";
import { CalendarDays, House, List, Settings } from "lucide-react";
import { LogoutButton } from "./LogoutButton";
import { Dashboard } from "../api/dashboard";

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `btn btn-ghost h-auto flex-col py-1 gap-0.5 md:min-h-9 md:py-1.5 md:gap-2.5 text-xs md:flex-row md:justify-start md:text-sm
    ${isActive ? "bg-primary/10 text-primary hover:bg-primary/15" : ""}`;

export function Layout() {
    // the user comes from RequireAuth; pass it on to the pages
    const dashboard = useOutletContext<Dashboard>();

    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            <nav className="order-last flex justify-around border-t border-base-300 p-1 md:sticky md:top-0 md:order-first md:h-screen md:w-48 md:flex-col md:justify-start md:gap-1 md:border-t-0 md:border-r md:p-3">
                <p className="brand mb-4 hidden text-primary md:block">
                    Verdandi
                </p>
                <NavLink to="/" end className={linkClass}>
                    <House size={18} strokeWidth={1.5} /> Today
                </NavLink>
                <NavLink to="/calendar" className={linkClass}>
                    <CalendarDays size={18} strokeWidth={1.5} /> Calendar
                </NavLink>
                <NavLink to="/services" className={linkClass}>
                    <List size={18} strokeWidth={1.5} /> Services
                </NavLink>
                <NavLink to="/settings" className={linkClass}>
                    <Settings size={18} strokeWidth={1.5} />
                    Settings
                </NavLink>
                <LogoutButton className="hidden justify-start md:mt-auto md:flex" />
            </nav>
            <div className="flex flex-1 flex-col p-8">
                <Outlet context={dashboard} />
            </div>
        </div>
    );
}
