import { useLayoutEffect, useRef } from "react";
import {
    NavLink,
    Outlet,
    useHref,
    useLocation,
    useOutletContext,
} from "react-router";
import { CalendarDays, House, List, Settings } from "lucide-react";
import { LogoutButton } from "./LogoutButton";
import { Dashboard } from "../api/dashboard";

// on a phone a bar at the bottom; from md up a pale lavender side menu whose current item opens into the page
const linkClass = ({ isActive }: { isActive: boolean }) =>
    `btn btn-ghost h-auto flex-col gap-0.5 py-1 text-xs shadow-none md:relative md:min-h-10 md:flex-row md:justify-start md:gap-2.5 md:rounded-full md:border-0 md:py-2 md:text-sm ${
        isActive
            ? "bg-primary/10 text-primary hover:bg-primary/15 md:bg-transparent md:text-(--menu-ink) md:hover:bg-transparent md:*:[svg]:-m-1.5 md:*:[svg]:size-7.5 md:*:[svg]:rounded-full md:*:[svg]:bg-primary md:*:[svg]:p-1.5 md:*:[svg]:text-primary-content"
            : "md:mr-2 md:text-(--menu-ink) md:menu-hover"
    }`;

/** Puts the light tab behind the current item; CSS slides it there from the previous one. */
function useMenuTab() {
    // the address of the current screen, as the links in the menu have it
    const href = useHref(useLocation().pathname);
    const menu = useRef<HTMLElement>(null);
    const tab = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
        function place() {
            const current = menu.current?.querySelector<HTMLElement>(
                `a[href="${href}"]`,
            );
            if (!current || !tab.current) return;
            tab.current.style.top = `${current.offsetTop}px`;
            tab.current.style.height = `${current.offsetHeight}px`;
        }
        place();
        // the web font and the window height both move the items
        document.fonts?.ready.then(place);
        window.addEventListener("resize", place);
        return () => window.removeEventListener("resize", place);
    }, [href]);

    return { menu, tab };
}

export function Layout() {
    // the user comes from RequireAuth; pass it on to the pages
    const dashboard = useOutletContext<Dashboard>();
    const { menu, tab } = useMenuTab();

    return (
        <div className="flex min-h-screen flex-col md:flex-row md:bg-(--menu)">
            <nav
                ref={menu}
                className="order-last flex justify-around border-t border-base-300 p-1 md:sticky md:top-0 md:order-first md:h-screen md:w-40 md:flex-col md:justify-start md:gap-1 md:border-t-0 md:py-4 md:pr-0 md:pl-2"
            >
                <span
                    ref={tab}
                    aria-hidden="true"
                    className="menu-tab absolute right-0 left-2 hidden rounded-l-full bg-(--bg) transition-[top] duration-300 motion-reduce:transition-none md:block"
                />
                <p className="brand mb-6 hidden px-3 text-(--menu-ink) md:block">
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
                {/* closes the list of screens; the rest sits at the bottom */}
                <hr className="mx-3 my-2 mr-5 hidden border-(--menu-ink)/20 md:block" />
                <div className="contents md:mt-auto md:flex md:flex-col md:gap-1">
                    <NavLink to="/settings" className={linkClass}>
                        <Settings size={18} strokeWidth={1.5} />
                        Settings
                    </NavLink>
                    <LogoutButton className="mr-2 hidden justify-start gap-2.5 rounded-full border-0 text-(--menu-ink) shadow-none md:menu-hover md:flex" />
                </div>
            </nav>
            <div className="flex flex-1 flex-col bg-(--bg) p-8 md:my-2 md:mr-2 md:min-w-0 md:rounded-3xl">
                <Outlet context={dashboard} />
            </div>
        </div>
    );
}
