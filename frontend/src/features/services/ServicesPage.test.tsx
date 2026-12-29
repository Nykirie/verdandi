import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { fakeApi, service } from "../../test/fakeApi";
import { ServicesPage } from "./ServicesPage";

const hands = { id: "hands", name: "Hands", active: true };
const feet = { id: "feet", name: "Feet", active: true };
const manicure = service("manicure", "Manicure", "hands");
const pedicure = service("pedicure", "Pedicure", "feet");

async function open(client = new QueryClient()) {
    render(
        <QueryClientProvider client={client}>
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

const groupInCategories = () =>
    screen.getByRole("button", { name: "Group them in categories" });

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

    it("fills in the example category with Tab", async () => {
        fakeApi([], []);
        const user = await open();
        await user.click(groupInCategories());

        await user.tab();

        expect(screen.getByLabelText("Category name")).toHaveProperty(
            "value",
            "Consultations",
        );
        // once there is a name, Tab moves on as usual
        await user.tab();
        expect(document.activeElement?.textContent).toBe("Cancel");
    });

    it("previews the real public page", async () => {
        fakeApi([hands], [manicure]);
        await open();

        const preview = await screen.findByTitle("Preview of your page");

        expect(preview.getAttribute("src")).toBe("/test-studio");
        expect(
            screen
                .getByRole("link", { name: "View page" })
                .getAttribute("href"),
        ).toBe("/test-studio");
    });

    it("reloads the preview only when something changed", async () => {
        const services = [manicure];
        fakeApi([hands], services);
        const client = new QueryClient();
        await open(client);
        const first = await screen.findByTitle("Preview of your page");
        // the page is told about new data a tick after it arrives
        const comeBack = () =>
            act(async () => {
                await client.refetchQueries();
                await new Promise((done) => setTimeout(done, 10));
            });

        await comeBack();
        expect(screen.getByTitle("Preview of your page")).toBe(first);

        services.push(pedicure);
        await comeBack();
        expect(screen.getByTitle("Preview of your page")).not.toBe(first);
    });

    it("starts an empty page with one card", async () => {
        fakeApi([], []);
        await open();

        expect(screen.getByText("What do you offer?")).toBeTruthy();
        expect(
            screen.getByRole("button", { name: "Add a service" }),
        ).toBeTruthy();
        expect(
            screen.queryByRole("button", { name: /Add a new service/ }),
        ).toBeNull();
        expect(
            screen.queryByRole("button", { name: /Add a category/ }),
        ).toBeNull();
    });

    it("replaces the card with the form that was opened from it", async () => {
        fakeApi([], []);
        const user = await open();

        await user.click(groupInCategories());

        expect(screen.queryByText("What do you offer?")).toBeNull();
        expect(screen.getByText("New category")).toBeTruthy();
    });

    it("has a general add button only while there are no categories", async () => {
        fakeApi([hands], [manicure]);
        await open();
        expect(
            screen.queryByRole("button", { name: "Add a new service" }),
        ).toBeNull();

        cleanup();
        fakeApi([], [manicure]);
        await open();

        expect(
            screen.getByRole("button", { name: "Add a new service" }),
        ).toBeTruthy();
    });

    it("adds a service without a category under Other", async () => {
        // every service is in a category, so Other is empty
        fakeApi([hands], [manicure]);
        const user = await open();

        await user.click(
            screen.getByRole("button", { name: "Add service in Other" }),
        );

        expect(screen.getByRole("heading", { name: "Other" })).toBeTruthy();
        expect(screen.getByText("New service in Other")).toBeTruthy();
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
