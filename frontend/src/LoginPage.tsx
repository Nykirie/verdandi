import { type FormEvent, useState } from "react";
import { Link, useLocation } from "react-router";
import { logIn } from "./api";

export function LoginPage() {
  const justRegistered = useLocation().state?.registered === true;
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setLoading(true);
    try {
      const response = await logIn(String(data.get("email")), String(data.get("password")));
      if (response.ok) {
        setLoggedIn(true);
      } else if (response.status === 401) {
        setError("Wrong email or password.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setLoading(false);
    }
  }

  if (loggedIn) {
    return (
      <main className="card">
        <h1>You are logged in</h1>
      </main>
    );
  }

  return (
    <main className="card">
      <h1>Log in</h1>
      {justRegistered && <p className="success">Account created. You can log in now.</p>}
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? "Logging in…" : "Log in"}</button>
      </form>
      <p>No account? <Link to="/register">Create one</Link></p>
    </main>
  );
}
