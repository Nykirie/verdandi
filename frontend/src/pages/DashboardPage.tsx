import { CalendarDays } from "lucide-react";

export function DashboardPage() {
    const now = new Date();
    const today = now.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });
    const hour = now.getHours();
    const greeting =
        hour < 12
            ? "Good morning"
            : hour < 18
              ? "Good afternoon"
              : "Good evening";

    return (
        <main>
            <p className="text-sm opacity-70">{today}</p>
            <h1>{greeting}</h1>
            <div className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-10 text-center">
                <CalendarDays className="mx-auto text-primary" size={40} />
                <p className="mt-4 font-semibold">No appointments yet</p>
                <p className="text-sm opacity-70">
                    Your bookings for today will appear here.
                </p>
            </div>
        </main>
    );
}
