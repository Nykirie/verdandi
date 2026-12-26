import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi, service } from "../../test/fakeApi";
import { renderAt } from "../../test/renderAt";
import { SampleServicesPage } from "./SampleServicesPage";

const reads = {
    "/api/v1/service-templates": [
        { name: "Pedicure", durationMin: 60, price: 30 },
    ],
    "/api/v1/studios": { studioName: "Maria", professionId: "nails" },
    "/api/v1/professions": [
        { professionId: "nails", code: "NAILS", name: "Nails technician" },
    ],
};

async function addSamples(existing: Parameters<typeof fakeApi>[0]) {
    const sent = fakeApi(
        existing,
        [],
        (request) =>
            request.url === "/api/v1/service-categories"
                ? Response.json({ id: "general" }, { status: 201 })
                : 204,
        reads,
    );
    const user = renderAt("/onboarding/services", <SampleServicesPage />);
    await user.click(
        await screen.findByRole("button", { name: "Add 1 service" }),
    );
    await screen.findByText("Went to /onboarding/contacts");
    return sent;
}

describe("SampleServicesPage", () => {
    it("starts the services in the general category of the profession", async () => {
        const sent = await addSamples([]);

        expect(sent[0].body).toEqual({ name: "Nails" });
        expect(sent[1].body).toMatchObject({
            name: "Pedicure",
            categoryId: "general",
        });
    });

    it("does not add the category twice when trying again", async () => {
        const sent = await addSamples([
            { id: "kept", name: "Nails", active: true },
        ]);

        expect(sent.map((r) => r.url)).toEqual(["/api/v1/services"]);
        expect(sent[0].body).toMatchObject({ categoryId: "kept" });
    });

    it("asks for the name of an own service, which can also be removed", async () => {
        const sent = fakeApi([], [], undefined, reads);
        const user = renderAt("/onboarding/services", <SampleServicesPage />);
        await user.click(
            await screen.findByRole("button", { name: "+ Add more" }),
        );

        await user.click(
            screen.getByRole("button", { name: "Add 2 services" }),
        );

        expect(await screen.findByText("Enter a name.")).toBeTruthy();
        expect(sent).toEqual([]);

        await user.click(screen.getByRole("button", { name: "Remove" }));

        expect(screen.queryByLabelText("Service name")).toBeNull();
    });

    it("comes back the way it was left", async () => {
        fakeApi(
            [],
            [service("1", "Pedicure", null), service("2", "Gel", null)],
            undefined,
            {
                ...reads,
                "/api/v1/service-templates": [
                    { name: "Pedicure", durationMin: 60, price: 30 },
                    { name: "Manicure", durationMin: 45, price: 20 },
                ],
            },
        );
        renderAt("/onboarding/services", <SampleServicesPage />);

        const box = async (name: string) =>
            (await screen.findByRole<HTMLInputElement>("checkbox", { name }))
                .checked;
        expect(await box("Pedicure")).toBe(true);
        expect(await box("Manicure")).toBe(false);
        expect(screen.getByDisplayValue("Gel")).toBeTruthy();
        expect(
            screen.getAllByLabelText<HTMLInputElement>(/Price/)[0].value,
        ).toBe("10");
    });

    it("hides a saved service that is unticked, without adding it again", async () => {
        const sent = fakeApi(
            [],
            [service("1", "Pedicure", null)],
            undefined,
            reads,
        );
        const user = renderAt("/onboarding/services", <SampleServicesPage />);

        await user.click(
            await screen.findByRole("checkbox", { name: "Pedicure" }),
        );
        await user.click(
            screen.getByRole("button", { name: "Save and continue" }),
        );

        await screen.findByText("Went to /onboarding/contacts");
        expect(sent).toEqual([
            {
                method: "PUT",
                url: "/api/v1/services/1/visibility",
                body: { isActive: false },
            },
        ]);
    });

    it("updates a saved service that is changed", async () => {
        const sent = fakeApi(
            [],
            [service("1", "Pedicure", null)],
            undefined,
            reads,
        );
        const user = renderAt("/onboarding/services", <SampleServicesPage />);
        const price = await screen.findByLabelText(/Price/);

        await user.clear(price);
        await user.type(price, "35");
        await user.click(
            screen.getByRole("button", { name: "Save and continue" }),
        );

        await screen.findByText("Went to /onboarding/contacts");
        expect(sent.map((r) => [r.method, r.url])).toEqual([
            ["PUT", "/api/v1/services/1"],
        ]);
        expect(sent[0].body).toMatchObject({ name: "Pedicure", price: 35 });
    });
});
