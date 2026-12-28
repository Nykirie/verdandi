import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../test/fakeApi";
import { renderAt } from "../test/renderAt";
import { LogoutButton } from "./LogoutButton";

describe("LogoutButton", () => {
    it("forgets the unfinished onboarding", async () => {
        sessionStorage.setItem("onboarding.contacts", '{"phone":"0888"}');
        fakeApi([], [], () => 200);
        const user = renderAt("/", <LogoutButton className="" />);

        await user.click(screen.getByRole("button", { name: "Log out" }));

        await screen.findByText("Went to /login");
        expect(sessionStorage.length).toBe(0);
    });
});
