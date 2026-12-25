import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../../test/fakeApi";
import { renderAt } from "../../test/renderAt";
import { RegisterPage } from "./RegisterPage";

async function createAccount(password: string) {
    const user = renderAt("/register", <RegisterPage />);
    await user.type(screen.getByLabelText("Email"), "maria@example.test");
    await user.type(
        screen.getByLabelText("Password", { selector: "input" }),
        password,
    );
    await user.click(screen.getByRole("button", { name: "Create account" }));
}

describe("RegisterPage", () => {
    it("signs in at once and asks to check the email", async () => {
        const sent = fakeApi([], []);

        await createAccount("test-only-value");

        expect(await screen.findByText("Went to /verify-email")).toBeTruthy();
        expect(sent.map((r) => r.url)).toEqual([
            "/api/v1/auth/register",
            "/api/v1/auth/login",
        ]);
    });

    it("says when the email is already in use", async () => {
        fakeApi([], [], () => 409);

        await createAccount("test-only-value");

        expect(
            await screen.findByText("This email is already in use."),
        ).toBeTruthy();
    });

    it("sends nothing when the password is too short", async () => {
        const sent = fakeApi([], []);

        await createAccount("short");

        expect(await screen.findByText("At least 10 characters.")).toBeTruthy();
        expect(sent).toEqual([]);
    });
});
