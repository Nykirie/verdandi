import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi, type Sent } from "../test/fakeApi";
import { renderAt } from "../test/renderAt";
import { SettingsPage } from "./SettingsPage";

function openSettings(answer: (request: Sent) => number = () => 200) {
    const sent = fakeApi([], [], answer, {
        "/api/v1/studios": { slug: "maria-nails", theme: "FREYA" },
    });
    const user = renderAt("/settings", <SettingsPage />);
    return { sent, user };
}

const theme = (name: string) => screen.findByRole("radio", { name });

describe("SettingsPage", () => {
    it("marks the theme the page has now", async () => {
        openSettings();

        expect(await theme("Freya")).toHaveProperty("checked", true);
        expect(await theme("Nott")).toHaveProperty("checked", false);
    });

    it("saves the theme that was picked", async () => {
        const { sent, user } = openSettings();

        await user.click(await theme("Nott"));

        expect(sent).toEqual([
            {
                method: "PUT",
                url: "/api/v1/studios/theme",
                body: { theme: "NOTT" },
            },
        ]);
    });

    it("says when the theme could not be saved", async () => {
        const { user } = openSettings(() => 500);

        await user.click(await theme("Nott"));

        expect((await screen.findByRole("alert")).textContent).toBe(
            "Could not change the theme. Try again.",
        );
        expect(await theme("Freya")).toHaveProperty("checked", true);
    });

    it("shows the public page as a preview", async () => {
        openSettings();

        const preview = await screen.findByTitle("Preview of your page");

        expect(preview.getAttribute("src")).toBe("/maria-nails");
    });

    it("hides the preview and shows it again", async () => {
        const { user } = openSettings();

        await user.click(
            await screen.findByRole("button", { name: "Hide preview" }),
        );
        expect(screen.queryByTitle("Preview of your page")).toBeNull();

        await user.click(
            screen.getByRole("button", { name: "Preview your page" }),
        );
        expect(screen.getByTitle("Preview of your page")).toBeTruthy();
    });

    it("links to the public page", async () => {
        openSettings();

        const link = await screen.findByRole("link", { name: "View page" });

        expect(link.getAttribute("href")).toBe("/maria-nails");
    });
});
