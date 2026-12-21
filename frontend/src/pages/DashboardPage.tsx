import { CalendarDays } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getStudios } from "../api/studios";

export function DashboardPage() {
    const { data: studios } = useQuery({
        queryKey: ["studios"],
        queryFn: getStudios,
    });
    const studio = studios?.[0];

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
            {studio && (
                <>
                    {studio.name}
                    <p className="text-sm opacity-70">
                        {window.location.origin}/{studio.slug}
                    </p>
                </>
            )}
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
