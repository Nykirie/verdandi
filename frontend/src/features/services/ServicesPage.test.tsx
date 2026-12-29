import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { fakeApi, service } from "../../test/fakeApi";
import { ServicesPage } from "./ServicesPage";

const hands = { id: "hands", name: "Hands", active: true };
const feet = { id: "feet", name: "Feet", active: true };
const manicure = service("manicure", "Manicure", "hands");
const pedicure = service("pedicure", "Pedicure", "feet");

async function open() {
    render(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter>
                <ServicesPage />
            </MemoryRouter>
        </QueryClientProvider>,
    );
    await screen.findByRole("heading", { name: "Services" });
    return userEvent.setup();
}

const row = (name: string) =>
    within(screen.getByRole("main")).getByRole("button", {
        name: new RegExp(`^${name}`),
    });

async function askToRemoveCategory(
    user: ReturnType<typeof userEvent.setup>,
    name: string,
) {
    await user.click(
        screen.getByRole("button", { name: `Actions for category ${name}` }),
    );
    await user.click(screen.getByRole("button", { name: "Remove" }));
    return within(screen.getByRole("dialog"));
}

describe("ServicesPage", () => {
    it("keeps one form open at a time", async () => {
        fakeApi([hands, feet], [manicure, pedicure]);
        const user = await open();

        await user.click(row("Manicure"));
        expect(screen.getByText("Edit service")).toBeTruthy();

        await user.click(
            screen.getAllByRole("button", { name: /^Add service/ })[0],
        );

        expect(screen.queryByText("Edit service")).toBeNull();
        expect(screen.getByText("New service in Hands")).toBeTruthy();
    });

    it("has a general add button only while there are no categories", async () => {
        fakeApi([hands], [manicure]);
        await open();
        expect(
            screen.queryByRole("button", { name: "Add a new service" }),
        ).toBeNull();

        cleanup();
        fakeApi([], []);
        await open();

        expect(
            screen.getByRole("button", { name: "Add a new service" }),
        ).toBeTruthy();
    });

    it("leaves hidden services out of the preview", async () => {
        fakeApi(
            [hands],
            [manicure, service("secret", "Secret offer", "hands", false)],
        );
        await open();

        const preview = within(
            await screen.findByRole("complementary", { name: "Your page" }),
        );

        expect(preview.getByText("Manicure")).toBeTruthy();
        expect(preview.queryByText("Secret offer")).toBeNull();
    });

    it("moves the services before removing their category", async () => {
        const sent = fakeApi([hands, feet], [manicure, pedicure]);
        const user = await open();

        const dialog = await askToRemoveCategory(user, "Hands");
        await user.click(dialog.getByRole("button", { name: "Remove" }));

        expect(sent).toEqual([
            {
                method: "PUT",
                url: "/api/v1/services/order",
                body: {
                    services: [
                        { serviceId: "pedicure", categoryId: "feet" },
                        { serviceId: "manicure", categoryId: "feet" },
                    ],
                },
            },
            { method: "DELETE", url: "/api/v1/service-categories/hands" },
        ]);
    });

    it("keeps the category when its services cannot be moved", async () => {
        const sent = fakeApi([hands, feet], [manicure, pedicure], () => 500);
        const user = await open();

        const dialog = await askToRemoveCategory(user, "Hands");
        await user.click(dialog.getByRole("button", { name: "Remove" }));

        expect(
            await dialog.findByText("Could not move the services. Try again."),
        ).toBeTruthy();
        expect(sent.map((r) => r.method)).toEqual(["PUT"]);
    });

    it("removes a service only after it is confirmed", async () => {
        const sent = fakeApi([hands], [manicure]);
        const user = await open();
        const askToRemove = async () => {
            await user.click(
                screen.getByRole("button", { name: /^Remove ?service$/ }),
            );
            return within(screen.getByRole("dialog"));
        };

        await user.click(row("Manicure"));
        const first = await askToRemove();
        await user.click(first.getByRole("button", { name: "Cancel" }));
        expect(sent).toEqual([]);

        await user.click(row("Manicure"));
        const second = await askToRemove();
        await user.click(second.getByRole("button", { name: "Remove" }));

        expect(sent).toEqual([
            { method: "DELETE", url: "/api/v1/services/manicure" },
        ]);
    });

    it("says when a category name is taken", async () => {
        fakeApi([hands], [manicure], () => 409);
        const user = await open();

        await user.click(
            screen.getByRole("button", { name: "Add a category" }),
        );
        await user.type(screen.getByLabelText("Category name"), "Hands");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(
            await screen.findByText(
                "You already have a category with this name.",
            ),
        ).toBeTruthy();
    });
});
