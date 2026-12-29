import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PagePreview } from "./PagePreview";

const page = () => screen.getByTitle("Preview of your page");
const view = (name: string) => screen.getByRole("button", { name });

describe("PagePreview", () => {
    it("shows the public page on a phone or in a browser", async () => {
        render(<PagePreview slug="maria-nails" version={1} className="" />);
        const user = userEvent.setup();
        expect(view("Phone").getAttribute("aria-pressed")).toBe("true");

        await user.click(view("Browser"));

        expect(view("Browser").getAttribute("aria-pressed")).toBe("true");
        expect(page().getAttribute("src")).toBe("/maria-nails");
    });
});
