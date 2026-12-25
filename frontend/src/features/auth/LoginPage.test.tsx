import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../../test/fakeApi";
import { renderAt } from "../../test/renderAt";
import { LoginPage } from "./LoginPage";

async function signIn(password: string) {
    const user = renderAt("/login", <LoginPage />);
    await user.type(screen.getByLabelText("Email"), "maria@example.test");
    if (password)
        await user.type(
            screen.getByLabelText("Password", { selector: "input" }),
            password,
        );
    await user.click(screen.getByRole("button", { name: "Sign in" }));
}

describe("LoginPage", () => {
    it("goes to the dashboard after signing in", async () => {
        const sent = fakeApi([], []);

        await signIn("test-only-value");

        expect(await screen.findByText("Went to /")).toBeTruthy();
        expect(sent[0].url).toBe("/api/v1/auth/login");
    });

    it("says when the email or password is wrong", async () => {
        fakeApi([], [], () => 401);

        await signIn("test-only-value");

        expect(
            await screen.findByText("Wrong email or password."),
        ).toBeTruthy();
    });

    it("sends nothing without a password", async () => {
        const sent = fakeApi([], []);

        await signIn("");

        expect(await screen.findByText("Enter your password.")).toBeTruthy();
        expect(sent).toEqual([]);
    });
});
