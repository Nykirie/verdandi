import { Clock, Globe, Link2 } from "lucide-react";
import { NavLink, Outlet } from "react-router";

const features = [
    {
        icon: Globe,
        title: "Your own page",
        text: "Clients book without creating an account.",
    },
    {
        icon: Clock,
        title: "No double bookings",
        text: "A taken time disappears by itself.",
    },
    {
        icon: Link2,
        title: "One link",
        text: "Put it in your Instagram bio or send it on Viber.",
    },
];

const tabClass = ({ isActive }: { isActive: boolean }) =>
    `flex-1 rounded-full py-2 text-center text-sm font-semibold ${isActive ? "bg-base-100 shadow-sm" : "opacity-60"}`;

export function AuthLayout() {
    return (
        <div className="ap-6 mx-auto grid min-h-screen max-w-6xl content-start items-start px-6 py-10 lg:grid-cols-2 lg:gap-12 lg:pt-24">
            <section className="text-center lg:text-left">
                <p className="brand text-primary">Verdandi</p>
                <h1 className="mt-6 hidden text-5xl leading-tight lg:block">
                    Your bookings, calm and in one place.
                </h1>
                <ul className="mt-8 hidden flex-col gap-5 lg:flex">
                    {features.map(({ icon: Icon, title, text }) => (
                        <li key={title} className="flex items-center gap-4">
                            <span className="rounded-xl bg-base-300 p-3 text-primary">
                                <Icon size={22} />
                            </span>
                            <div>
                                <p className="font-semibold">{title}</p>
                                <p className="text-sm opacity-70">{text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
            <main className="w-full max-w-md justify-self-center rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm">
                <nav className="mb-6 flex rounded-full bg-base-300 p-1">
                    <NavLink to="/login" className={tabClass}>
                        Sign in
                    </NavLink>
                    <NavLink to="/register" className={tabClass}>
                        Create account
                    </NavLink>
                </nav>
                <Outlet />
            </main>
        </div>
    );
}
