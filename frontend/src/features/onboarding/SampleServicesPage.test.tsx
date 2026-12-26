import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../../test/fakeApi";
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
    await screen.findByText("Went to /");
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
});
