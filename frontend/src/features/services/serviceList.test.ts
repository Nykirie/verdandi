import { describe, expect, it } from "vitest";
import { service } from "../../test/fakeApi";
import { groupServices, priceLabel } from "./serviceList";

describe("groupServices", () => {
    const hands = { id: "hands", name: "Hands", active: true };

    it("puts services without a known category last", () => {
        const groups = groupServices(
            [hands],
            [
                service("1", "Manicure", "hands"),
                service("2", "Massage", null),
                service("3", "Pedicure", "deleted"),
            ],
        );

        expect(
            groups.map((g) => [g.category?.name, g.items.map((s) => s.name)]),
        ).toEqual([
            ["Hands", ["Manicure"]],
            [undefined, ["Massage", "Pedicure"]],
        ]);
    });
});

describe("priceLabel", () => {
    it("says Free for a price of zero", () => {
        expect(priceLabel(0)).toBe("Free");
        expect(priceLabel(12.5)).toBe("€12.50");
    });
});
