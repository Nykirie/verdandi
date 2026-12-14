import {type SubmitEvent, useState} from "react";
import {Link, useNavigate} from "react-router";
import {register} from "./api";

export function RegisterPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password"));
    if (password !== data.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
        const response = await register(String(data.get("email")), password);
      if (response.ok) {
        navigate("/login", { state: { registered: true } });
      } else if (response.status === 409) {
          setError("This email is already in use.");
      } else {
        setError("Could not create the account. Check your details and try again.");
      }
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="card">
      <h1>Create account</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={72} required />

        <label htmlFor="confirmPassword">Repeat password</label>
        <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required />

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? "Creating…" : "Create account"}</button>
      </form>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </main>
  );
}
