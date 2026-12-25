import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi, type Sent } from "../../test/fakeApi";
import { renderAt } from "../../test/renderAt";
import { OnboardingPage } from "./OnboardingPage";

const professions = [
    { professionId: "other", code: "OTHER", name: "Other", isActive: true },
    { professionId: "nails", code: "NAILS", name: "Nails", isActive: true },
];

async function fillIn(answer?: (request: Sent) => number | Response) {
    const sent = fakeApi([], [], answer, {
        // no studio yet
        "/api/v1/studios": 404,
        "/api/v1/professions": professions,
    });
    const user = renderAt("/onboarding", <OnboardingPage />);
    await user.click(await screen.findByRole("radio", { name: "Nails" }));
    await user.type(screen.getByLabelText("Studio name"), "Maria");
    return { sent, user };
}

describe("OnboardingPage", () => {
    it("lists the other professions last", async () => {
        await fillIn();

        const names = screen
            .getAllByRole("radio")
            .slice(0, 2)
            .map((radio) => radio.getAttribute("value"));

        expect(names).toEqual(["nails", "other"]);
    });

    it("adds the profession to the address of a personal page", async () => {
        const { user } = await fillIn();

        await user.click(screen.getByRole("radio", { name: /^Use my name/ }));

        expect(screen.getByText("-nails")).toBeTruthy();
    });

    it("creates the studio and goes to the services step", async () => {
        const { sent, user } = await fillIn();

        await user.click(screen.getByRole("button", { name: "Create studio" }));

        expect(
            await screen.findByText("Went to /onboarding/services"),
        ).toBeTruthy();
        expect(sent[0].body).toEqual({
            studioName: "Maria",
            professionId: "nails",
            personalName: false,
        });
    });

    it("says when the name is reserved", async () => {
        const { user } = await fillIn(() =>
            Response.json({ code: "SLUG_RESERVED" }, { status: 409 }),
        );

        await user.click(screen.getByRole("button", { name: "Create studio" }));

        expect(
            await screen.findByText("This name is not available."),
        ).toBeTruthy();
    });
});
