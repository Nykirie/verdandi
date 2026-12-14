import {useEffect, useState} from "react";
import {Link, useNavigate} from "react-router";
import {logOut} from "./api";

export function MePage() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    async function handleLogout() {
        const response = await logOut();
        if (response.ok) {
            navigate("/login", {replace: true});
        }
    }

    useEffect(() => {
        async function load() {
            try {
                const response = await fetch("/api/v1/me");
                if (response.status === 401) {
                    setError((await response.json()).message);
                } else if (response.ok) {
                    setEmail((await response.json()).email);
                } else {
                    setError("Something went wrong. Please try again.");
                }
            } catch {
                setError("Cannot reach the server.");
            }
        }

        load();
    }, []);

    if (error) {
        return (
            <main className="card">
                <h1>{error}</h1>
                <p><Link to="/login">Go to log in</Link></p>
            </main>
        );
    }

    return (
        <main className="card">
            <h1>Hello {email}</h1>
            <button onClick={handleLogout}>Log out</button>
        </main>
    );
}
