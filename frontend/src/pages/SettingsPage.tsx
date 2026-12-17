import { LogoutButton } from "../components/LogoutButton";

export function SettingsPage() {
    return (
        <main className="flex flex-1 flex-col">
            <h1>Settings</h1>
            <LogoutButton className="mt-auto w-full rounded-full border-base-300 bg-base-100 md:hidden" />
        </main>
    );
}
