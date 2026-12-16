import { LogoutButton } from "../components/LogoutButton";

export function SettingsPage() {
    return (
        <main className="card">
            <h1>Settings</h1>
            <LogoutButton className="w-full md:hidden" />
        </main>
    );
}
