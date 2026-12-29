import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ServiceForm } from "../../../api/schemas";
import { fakeApi } from "../../../test/fakeApi";
import { renderAt } from "../../../test/renderAt";
import { ServiceEditor } from "./ServiceEditor";

const hands = { id: "hands", name: "Hands", active: true };
const feet = { id: "feet", name: "Feet", active: true };

function openForm(
    defaultValues?: Partial<ServiceForm>,
    categories = [hands, feet],
) {
    fakeApi(categories, []);
    const save = vi.fn<(values: ServiceForm) => Promise<Response>>(
        async () => new Response(null),
    );
    const user = renderAt(
        "/",
        <ServiceEditor
            title="New service"
            defaultValues={defaultValues}
            save={save}
            onClose={() => {}}
        />,
    );
    return { save, user };
}

const button = (name: string) => screen.getByRole("button", { name });
const field = (name: string | RegExp) => screen.queryByLabelText(name);

describe("ServiceEditor", () => {
    it("adds a new service from one line: name, minutes and price", async () => {
        const { save, user } = openForm();
        expect(screen.queryByRole("group", { name: "Duration" })).toBeNull();

        await user.type(screen.getByLabelText("Name"), "Manicure");
        await user.type(screen.getByLabelText("Minutes"), "75");
        await user.type(screen.getByLabelText("Price"), "25");
        await user.click(button("Add"));

        expect(save.mock.calls[0][0]).toMatchObject({
            name: "Manicure",
            durationMin: 75,
            bufferMin: 0,
            price: 25,
        });
    });

    it("takes 0 for a price that was not typed", async () => {
        const { save, user } = openForm();
        const price = screen.getByLabelText("Price");
        expect(price).toHaveProperty("value", "0");

        await user.type(screen.getByLabelText("Name"), "Consultation");
        await user.type(screen.getByLabelText("Minutes"), "30");
        await user.clear(price);
        await user.tab();

        expect(price).toHaveProperty("value", "0");
        await user.click(button("Add"));
        expect(save.mock.calls[0][0].price).toBe(0);
    });

    it("replaces the 0 with the price that is typed", async () => {
        const { user } = openForm();

        await user.click(screen.getByLabelText("Price"));
        await user.keyboard("25");

        expect(screen.getByLabelText("Price")).toHaveProperty("value", "25");
    });

    it("keeps what was typed when more options are opened", async () => {
        const { save, user } = openForm();

        await user.type(screen.getByLabelText("Name"), "Manicure");
        await user.type(screen.getByLabelText("Price"), "25");
        await user.click(button("More options"));

        expect(field("Name")).toHaveProperty("value", "Manicure");
        expect(field("Price")).toHaveProperty("value", "25");
        await user.click(button("60 min"));
        await user.click(button("Add"));

        expect(save.mock.calls[0][0]).toMatchObject({
            name: "Manicure",
            durationMin: 60,
            bufferMin: 0,
            price: 25,
        });
    });

    it("takes another duration in place of the last button", async () => {
        const { save, user } = openForm();
        await user.click(button("More options"));
        await user.type(screen.getByLabelText("Name"), "Manicure");
        await user.type(screen.getByLabelText("Price"), "25");

        await user.click(button("Other duration"));
        await user.type(screen.getByLabelText("Minutes"), "75");

        expect(
            screen
                .getByRole("group", { name: "Duration" })
                .contains(screen.getByLabelText("Minutes")),
        ).toBe(true);
        await user.click(button("Add"));
        expect(save.mock.calls[0][0].durationMin).toBe(75);
    });

    it("brings the last button back when a usual duration is picked", async () => {
        const { user } = openForm();
        await user.click(button("More options"));
        await user.click(button("Other duration"));

        await user.click(button("60 min"));

        expect(field("Minutes")).toBeNull();
        expect(button("Other duration")).toBeTruthy();
    });

    it("shows only the duration of an existing service", async () => {
        const { save, user } = openForm({
            name: "Manicure",
            durationMin: 60,
            price: 25,
        });
        expect(screen.queryByRole("group", { name: "Duration" })).toBeNull();
        expect(field(/Duration/)).toHaveProperty("value", "60");

        await user.clear(screen.getByLabelText(/Duration/));
        await user.type(screen.getByLabelText(/Duration/), "75");
        await user.click(button("Save"));

        expect(save.mock.calls[0][0].durationMin).toBe(75);
    });

    it("shows what an existing service already has", async () => {
        openForm({
            name: "Manicure",
            durationMin: 75,
            bufferMin: 10,
            price: 25,
            description: "Filing and polish",
        });

        expect(field(/Duration/)).toHaveProperty("value", "75");
        expect(field("Break after")).toHaveProperty("value", "10");
        expect(field(/What's included/)).toHaveProperty(
            "value",
            "Filing and polish",
        );
    });

    it("shows the break and the description only when asked", async () => {
        const { user } = openForm();
        await user.click(button("More options"));
        expect(field("Break after")).toBeNull();
        expect(field(/What's included/)).toBeNull();

        await user.click(button("+ Break after"));
        await user.click(button("+ What's included"));

        expect(field("Break after")).not.toBeNull();
        expect(field(/What's included/)).not.toBeNull();
    });

    it("goes back from all options to the one line", async () => {
        const { user } = openForm();
        await user.type(screen.getByLabelText("Name"), "Manicure");
        await user.click(button("More options"));

        await user.click(button("Fewer options"));

        expect(button("Add")).toBeTruthy();
        expect(field("Name")).toHaveProperty("value", "Manicure");
    });

    it("leaves the minutes empty after going to all options and back", async () => {
        const { user } = openForm();
        await user.click(screen.getByLabelText("Minutes"));
        await user.tab();

        await user.click(button("More options"));
        await user.click(button("Fewer options"));

        expect(field("Minutes")).toHaveProperty("value", "");
    });

    it("can take the break and the description away again", async () => {
        const { save, user } = openForm({
            name: "Manicure",
            durationMin: 60,
            bufferMin: 10,
            price: 25,
            description: "Filing and polish",
        });

        await user.click(button("Remove break"));
        await user.click(button("Remove what's included"));

        expect(field("Break after")).toBeNull();
        expect(field(/What's included/)).toBeNull();
        await user.click(button("Save"));
        expect(save.mock.calls[0][0]).toMatchObject({
            bufferMin: 0,
            description: "",
        });
    });

    it("asks for the duration when none is picked", async () => {
        const { save, user } = openForm({ name: "Manicure", price: 25 });

        await user.click(button("Save"));

        expect(await screen.findByText("Enter the duration.")).toBeTruthy();
        expect(save).not.toHaveBeenCalled();
    });

    it("does not ask about the category when added from one", async () => {
        const { save, user } = openForm({ categoryId: "hands" });
        await user.click(button("More options"));
        await user.type(screen.getByLabelText("Name"), "Manicure");
        await user.click(button("60 min"));
        await user.type(screen.getByLabelText("Price"), "25");

        expect(screen.queryByRole("combobox", { name: "Category" })).toBeNull();
        await user.click(button("Add"));

        expect(save.mock.calls[0][0].categoryId).toBe("hands");
    });

    it("moves an existing service to Other", async () => {
        const { save, user } = openForm(
            {
                name: "Manicure",
                durationMin: 60,
                price: 25,
                categoryId: "hands",
            },
            [hands],
        );
        const select = await screen.findByRole("combobox", {
            name: "Category",
        });
        expect(select).toHaveProperty("value", "hands");

        await user.selectOptions(select, "Other");
        await user.click(button("Save"));

        expect(save.mock.calls[0][0].categoryId).toBeNull();
    });

    it("has the category of an existing service picked", async () => {
        openForm({ name: "Manicure", categoryId: "feet" });

        // the categories arrive after the form is already there
        const option = await screen.findByRole("option", { name: "Feet" });

        expect(option).toHaveProperty("selected", true);
    });
});
