import { Mail } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router";
import { Dashboard } from "../../api/dashboard";

/** Placeholder for the email check: for now the user can only continue. */
export function VerifyEmailPage() {
    const navigate = useNavigate();
    const account = useOutletContext<Dashboard>();

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-10 text-center">
            <p className="brand text-primary">Verdandi</p>
            <Mail className="mx-auto mt-8 text-primary" size={40} />
            <h1 className="mt-4 text-3xl">Check your email</h1>
            <p className="mt-2 text-sm opacity-70">
                We will ask you to confirm {account.email} here.
            </p>
            <button
                type="button"
                className="btn mt-8 h-11 w-full rounded-full shadow-none btn-primary"
                onClick={() => navigate("/", { replace: true })}
            >
                Continue
            </button>
        </main>
    );
}
