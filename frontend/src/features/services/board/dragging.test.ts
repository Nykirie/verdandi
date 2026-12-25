import { describe, expect, it } from "vitest";
import { service } from "../../../test/fakeApi";
import { movedServices } from "./dragging";
import { groupServices } from "../serviceList";

const groups = groupServices(
    [
        { id: "hands", name: "Hands", active: true },
        { id: "feet", name: "Feet", active: true },
    ],
    [
        service("a", "A", "hands"),
        service("b", "B", "hands"),
        service("c", "C", "feet"),
    ],
);

const after = (id: string, overId: string, categoryId: string) =>
    movedServices(groups, id, overId, categoryId)?.map(
        (s) => `${s.id}:${s.categoryId}`,
    );

describe("movedServices", () => {
    it("moves a service down within its category", () => {
        expect(after("a", "b", "hands")).toEqual([
            "b:hands",
            "a:hands",
            "c:feet",
        ]);
    });

    it("puts a service at the end of a category it is dropped on", () => {
        expect(after("a", "list:feet", "feet")).toEqual([
            "b:hands",
            "c:feet",
            "a:feet",
        ]);
    });
});
