import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../../test/fakeApi";
import { renderAt } from "../../test/renderAt";
import { ContactsPage } from "./ContactsPage";

const reads = {
    "/api/v1/studios": { studioName: "Maria", specialistName: "Maria" },
};

async function openPage(answer?: Parameters<typeof fakeApi>[2]) {
    const sent = fakeApi([], [], answer, reads);
    const user = renderAt("/onboarding/contacts", <ContactsPage />);
    await screen.findByLabelText("Your name");
    return { sent, user };
}

describe("ContactsPage", () => {
    it("starts with the name already known", async () => {
        await openPage();

        expect(screen.getByLabelText<HTMLInputElement>("Your name").value).toBe(
            "Maria",
        );
    });

    it("saves the contacts and goes to the dashboard", async () => {
        const { sent, user } = await openPage(() => 200);

        await user.type(screen.getByLabelText("Your phone"), "0888 123 456");
        await user.type(screen.getByLabelText("Your instagram"), "maria.nails");
        await user.click(screen.getByLabelText("At my address"));
        await user.type(
            screen.getByLabelText("Your address"),
            "Shipka 1, Sofia",
        );
        await user.click(screen.getByLabelText("I go to people's addresses"));
        await user.click(screen.getByRole("button", { name: "Save contacts" }));

        await screen.findByText("Went to /");
        expect(sent).toEqual([
            {
                method: "PUT",
                url: "/api/v1/studios/contacts",
                body: {
                    specialistName: "Maria",
                    phone: "0888 123 456",
                    instagram: "maria.nails",
                    address: "Shipka 1, Sofia",
                    comesToClient: true,
                },
            },
        ]);
    });

    it("shows what the server says is wrong with the phone", async () => {
        const { user } = await openPage(() =>
            Response.json(
                {
                    fieldErrors: [
                        { field: "phone", message: "Phone is not valid." },
                    ],
                },
                { status: 400 },
            ),
        );

        await user.type(screen.getByLabelText("Your phone"), "123");
        await user.click(screen.getByRole("button", { name: "Save contacts" }));

        expect(await screen.findByText("Phone is not valid.")).toBeTruthy();
    });

    it("can be skipped without saving", async () => {
        const { sent, user } = await openPage();

        await user.click(screen.getByRole("button", { name: "Skip for now" }));

        await screen.findByText("Went to /");
        expect(sent).toEqual([]);
    });

    it("shows the contacts that are already saved", async () => {
        fakeApi([], [], undefined, {
            "/api/v1/studios": {
                specialistName: "Maria",
                phone: "+359888123456",
                instagram: "maria.nails",
                address: "Shipka 1, Sofia",
                comesToClient: true,
            },
        });
        renderAt("/onboarding/contacts", <ContactsPage />);

        const value = (label: string) =>
            screen.getByLabelText<HTMLInputElement>(label).value;
        await screen.findByLabelText("Your name");
        expect(value("Your phone")).toBe("+359888123456");
        expect(value("Your instagram")).toBe("maria.nails");
        expect(value("Your address")).toBe("Shipka 1, Sofia");
        expect(
            screen.getByLabelText<HTMLInputElement>(
                "I go to people's addresses",
            ).checked,
        ).toBe(true);
    });

    it("goes back to the services without saving", async () => {
        const { sent, user } = await openPage();

        await user.click(screen.getByRole("button", { name: "Back" }));

        await screen.findByText("Went to /onboarding/services");
        expect(sent).toEqual([]);
    });
});
