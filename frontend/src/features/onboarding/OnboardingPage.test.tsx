import { cleanup, screen, waitFor } from "@testing-library/react";
import { useNavigate } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fakeApi, type Sent } from "../../test/fakeApi";
import { renderAt } from "../../test/renderAt";
import { OnboardingPage } from "./OnboardingPage";

const slugUrl = "/api/v1/studios/slug?studioName=Maria";

const reads = {
    // no studio yet
    "/api/v1/studios": 404,
    "/api/v1/professions": [
        { professionId: "other", code: "OTHER", name: "Other", isActive: true },
        { professionId: "nails", code: "NAILS", name: "Nails", isActive: true },
        { professionId: "hair", code: "HAIR", name: "Hair", isActive: true },
    ],
    "/api/v1/service-templates?professionId=nails": [
        { name: "Pedicure", durationMin: 60, price: 30 },
    ],
    "/api/v1/service-templates?professionId=hair": [
        { name: "Haircut", durationMin: 45, price: 25 },
    ],
    [slugUrl]: { slug: "maria" },
};

type Answer = (request: Sent) => number | Response;

/** Stands in for the browser's own back button. */
function BrowserBack() {
    const navigate = useNavigate();
    return <button onClick={() => navigate(-1)}>Browser back</button>;
}

function openPage(
    answer: Answer = () => 201,
    overrides = {},
    url = "/onboarding",
) {
    const sent = fakeApi([], [], answer, { ...reads, ...overrides });
    const user = renderAt(
        "/onboarding",
        <>
            <BrowserBack />
            <OnboardingPage />
        </>,
        url,
    );
    return { sent, user };
}

type User = ReturnType<typeof openPage>["user"];

const click = async (user: User, role: "button" | "radio", name: string) =>
    user.click(await screen.findByRole(role, { name }));

/** The text a screen reader reads after the name of the field. */
const describedBy = async (input: HTMLElement) =>
    waitFor(() => {
        const id = input.getAttribute("aria-describedby");
        expect(id).toBeTruthy();
        return document.getElementById(id!)?.textContent;
    });

async function goToContacts(answer?: Answer) {
    const page = openPage(answer);
    await click(page.user, "radio", "Nails");
    await page.user.type(screen.getByLabelText("Studio name"), "Maria");
    await click(page.user, "button", "Next");
    await screen.findByText("Step 2 of 4");
    return page;
}

async function goToWorkplace(answer?: Answer) {
    const page = await goToContacts(answer);
    await page.user.type(screen.getByLabelText("Your name"), "Maria M");
    await page.user.type(screen.getByLabelText("Your phone"), "0888 123 456");
    await click(page.user, "button", "Next");
    await screen.findByText("Step 3 of 4");
    return page;
}

async function goToServices(answer?: Answer) {
    const page = await goToWorkplace(answer);
    await click(page.user, "button", "Skip for now");
    await screen.findByText("Step 4 of 4");
    return page;
}

async function addReady(user: User) {
    await click(user, "button", "Start with examples");
}

async function goToReadyServices(answer?: Answer) {
    const page = await goToServices(answer);
    await addReady(page.user);
    return page;
}

const names = () =>
    screen
        .queryAllByLabelText<HTMLInputElement>("Service name")
        .map((name) => name.value);

const contacts = {
    specialistName: "Maria M",
    phone: "0888 123 456",
    instagram: "",
    address: "",
    comesToClient: false,
};

const created = (services: unknown[], changes = {}) => ({
    studioName: "Maria",
    professionId: "nails",
    services,
    contacts: { ...contacts, ...changes },
});

const pedicure = {
    name: "Pedicure",
    durationMin: 60,
    bufferMin: 0,
    price: 30,
};

const input = (label: string | RegExp) =>
    screen.getByLabelText<HTMLInputElement>(label);

describe("OnboardingPage", () => {
    // what was typed must not travel from one test to the next
    afterEach(() => sessionStorage.clear());

    it("sends a user who already has a studio to the dashboard", async () => {
        openPage(undefined, {
            "/api/v1/studios": { studioName: "Maria", professionId: "nails" },
        });

        expect(await screen.findByText("Went to /")).toBeTruthy();
    });

    it("lists the other professions last", async () => {
        openPage();
        await screen.findByRole("radio", { name: "Nails" });

        const values = screen
            .getAllByRole("radio")
            .slice(0, 3)
            .map((radio) => radio.getAttribute("value"));

        expect(values).toEqual(["hair", "nails", "other"]);
    });

    it("asks only for the name of the studio", async () => {
        const { user } = openPage();
        await click(user, "radio", "Nails");
        await user.type(screen.getByLabelText("Studio name"), "Maria");

        expect(screen.queryByRole("radio", { name: /Use my/ })).toBeNull();
        expect(screen.getByText(`${window.location.host}/maria`)).toBeTruthy();
    });

    it("stays on the first step when the name is not available", async () => {
        const { user } = openPage(undefined, { [slugUrl]: 409 });
        await click(user, "radio", "Nails");
        await user.type(screen.getByLabelText("Studio name"), "Maria");

        await click(user, "button", "Next");

        expect(
            await screen.findByText("This name is not available."),
        ).toBeTruthy();
        expect(screen.getByText("Step 1 of 4")).toBeTruthy();
    });

    it("shows the address on the last step and says it is not reserved", async () => {
        await goToServices();

        expect(screen.getByText(`${window.location.host}/maria`)).toBeTruthy();
        expect(
            screen.getByText("Not reserved until you create the studio."),
        ).toBeTruthy();
    });

    it("saves nothing before the last step", async () => {
        const { sent } = await goToServices();

        expect(sent).toEqual([]);
    });

    it("creates the studio with everything at once", async () => {
        const { sent, user } = await goToWorkplace();
        await user.click(screen.getByLabelText("At my address"));
        await user.type(screen.getByLabelText("Your address"), "Shipka 1");
        await click(user, "button", "Next");
        await addReady(user);
        await user.clear(input(/Price/));
        await user.type(input(/Price/), "35");

        await click(user, "button", "Create studio");

        await screen.findByText("Went to /");
        expect(sent.map((r) => [r.method, r.url])).toEqual([
            ["POST", "/api/v1/studios"],
        ]);
        expect(sent[0].body).toEqual(
            created([{ ...pedicure, price: 35 }], { address: "Shipka 1" }),
        );
    });

    it("starts with no services and creates the studio like that", async () => {
        const { sent, user } = await goToServices();
        expect(names()).toEqual([]);

        await click(user, "button", "Create studio");

        await screen.findByText("Went to /");
        expect(sent[0].body).toEqual(created([]));
    });

    it("opens the dashboard when the studio turns out to exist already", async () => {
        let exists = false;
        const { user } = await goToServices(() => {
            exists = true;
            return Response.json(
                { code: "STUDIO_LIMIT_REACHED" },
                { status: 409 },
            );
        });
        // the first request got through, so reading the studio now finds it
        const fake = fetch;
        vi.stubGlobal("fetch", async (url: string, init?: RequestInit) =>
            exists && !init?.method && url === "/api/v1/studios"
                ? Response.json({ studioId: "studio", slug: "maria" })
                : fake(url, init),
        );

        await click(user, "button", "Create studio");

        expect(await screen.findByText("Went to /")).toBeTruthy();
    });

    it("stays on the step after a conflict when there is still no studio", async () => {
        const { user } = await goToServices(() =>
            Response.json({ code: "DATA_CONFLICT" }, { status: 409 }),
        );

        await click(user, "button", "Create studio");

        await screen.findByText("Could not create the studio. Try again.");
        expect(screen.getByText("Step 4 of 4")).toBeTruthy();
    });

    it("adds the ready-made services only once", async () => {
        await goToReadyServices();

        expect(names()).toEqual(["Pedicure"]);
        expect(
            screen.queryByRole("button", { name: "Start with examples" }),
        ).toBeNull();
    });

    it("sends the new name of a ready-made service", async () => {
        const { sent, user } = await goToReadyServices();
        await user.clear(input("Service name"));
        await user.type(input("Service name"), "Spa pedicure");

        await click(user, "button", "Create studio");

        await screen.findByText("Went to /");
        expect(sent[0].body).toEqual(
            created([{ ...pedicure, name: "Spa pedicure" }]),
        );
    });

    it("leaves out a removed service", async () => {
        const { sent, user } = await goToReadyServices();
        await click(user, "button", "Remove");

        await click(user, "button", "Create studio");

        await screen.findByText("Went to /");
        expect(sent[0].body).toEqual(created([]));
    });

    it("gives an own service a price of 0", async () => {
        const { sent, user } = await goToServices();
        await click(user, "button", "+ Add a service");
        await user.type(input("Service name"), "Gel");

        await click(user, "button", "Create studio");

        await screen.findByText("Went to /");
        expect(sent[0].body).toEqual(
            created([{ name: "Gel", durationMin: 60, bufferMin: 0, price: 0 }]),
        );
    });

    it("does not let the contacts be skipped", async () => {
        const { user } = await goToContacts();

        expect(
            screen.queryByRole("button", { name: "Skip for now" }),
        ).toBeNull();
        await click(user, "button", "Next");
        expect(await screen.findByText("Enter your phone.")).toBeTruthy();
        expect(screen.getByText("Step 2 of 4")).toBeTruthy();
    });

    it("says at once when the Instagram name is too long", async () => {
        const { user } = await goToContacts();
        await user.type(input("Your name"), "Maria");
        await user.type(input("Your phone"), "0888 123 456");
        await user.type(input("Your Instagram"), "a".repeat(31));

        await click(user, "button", "Next");

        expect(await screen.findByText("At most 30 characters.")).toBeTruthy();
    });

    it("says at once when the address is too long", async () => {
        const { user } = await goToWorkplace();
        await user.click(screen.getByLabelText("At my address"));
        await user.click(input("Your address"));
        await user.paste("a".repeat(201));

        await click(user, "button", "Next");

        expect(await screen.findByText("At most 200 characters.")).toBeTruthy();
    });

    it("keeps what was typed when going back and forth", async () => {
        const { user } = await goToReadyServices();
        await user.clear(input(/Price/));
        await user.type(input(/Price/), "35");

        await click(user, "button", "Back");
        await click(user, "button", "Back");
        expect(input("Your name").value).toBe("Maria M");
        await click(user, "button", "Back");
        expect(input("Studio name").value).toBe("Maria");

        await click(user, "button", "Next");
        await click(user, "button", "Next");
        await click(user, "button", "Next");
        expect(
            (await screen.findByLabelText<HTMLInputElement>(/Price/)).value,
        ).toBe("35");
    });

    it("says why it cannot go on with a service without a name", async () => {
        const { user } = await goToServices();
        await click(user, "button", "+ Add a service");

        await click(user, "button", "Create studio");

        expect(await screen.findByText("Enter a name.")).toBeTruthy();
    });

    it("links each error on the services step to its field", async () => {
        const { user } = await goToServices();
        await click(user, "button", "+ Add a service");
        const duration = screen.getByLabelText(/Duration/);
        await user.clear(duration);

        await click(user, "button", "Create studio");

        const name = screen.getByLabelText("Service name");
        expect(await describedBy(name)).toBe("Enter a name.");
        expect(await describedBy(duration)).toBe("Enter the duration.");
    });

    it("marks what is required on every step", async () => {
        const { user } = openPage();
        const required = (label: string | RegExp) =>
            (screen.getAllByLabelText(label).at(-1) as HTMLInputElement)
                .required;
        await click(user, "radio", "Nails");
        expect(required("Studio name")).toBe(true);
        await user.type(screen.getByLabelText("Studio name"), "Maria");
        await click(user, "button", "Next");

        await screen.findByText("Step 2 of 4");
        expect(required("Your name")).toBe(true);
        expect(required("Your phone")).toBe(true);
        expect(required("Your Instagram")).toBe(false);
        await user.type(screen.getByLabelText("Your name"), "Maria");
        await user.type(screen.getByLabelText("Your phone"), "0888 123 456");
        await click(user, "button", "Next");
        await click(user, "button", "Skip for now");

        await click(user, "button", "+ Add a service");
        expect(required("Service name")).toBe(true);
        expect(required(/Duration/)).toBe(true);
        expect(required(/Price/)).toBe(false);
    });

    it("goes one step back with the back button of the browser", async () => {
        const { user } = await goToWorkplace();

        await click(user, "button", "Browser back");

        expect(await screen.findByText("Step 2 of 4")).toBeTruthy();
        expect(input("Your name").value).toBe("Maria M");
    });

    it("does not go forward again after the Back of the page", async () => {
        const { user } = await goToWorkplace();
        await click(user, "button", "Back");
        await screen.findByText("Step 2 of 4");

        await click(user, "button", "Browser back");

        expect(await screen.findByText("Step 1 of 4")).toBeTruthy();
    });

    it("does not jump to a step whose earlier ones are empty", async () => {
        openPage(undefined, {}, "/onboarding?step=4");

        expect(await screen.findByText("Step 1 of 4")).toBeTruthy();
    });

    it("keeps the services of each profession", async () => {
        const { user } = await goToReadyServices();
        await user.clear(input(/Price/));
        await user.type(input(/Price/), "35");
        const toFirstStep = async () => {
            await click(user, "button", "Back");
            await click(user, "button", "Back");
            await click(user, "button", "Back");
        };
        const toServices = async () => {
            await click(user, "button", "Next");
            await click(user, "button", "Next");
            await click(user, "button", "Skip for now");
        };

        await toFirstStep();
        await click(user, "radio", "Hair");
        await toServices();
        await addReady(user);
        expect(names()).toEqual(["Haircut"]);
        await toFirstStep();
        await click(user, "radio", "Nails");
        await toServices();

        expect(
            (await screen.findByLabelText<HTMLInputElement>(/Price/)).value,
        ).toBe("35");
    });

    it("offers the samples of the newly chosen profession", async () => {
        const { user } = await goToServices();
        await click(user, "button", "Back");
        await click(user, "button", "Back");
        await click(user, "button", "Back");

        await click(user, "radio", "Hair");
        await click(user, "button", "Next");
        await click(user, "button", "Next");
        await click(user, "button", "Skip for now");
        await addReady(user);

        expect(names()).toEqual(["Haircut"]);
    });

    it("comes back to the same step after a reload", async () => {
        const { user } = await goToReadyServices();
        await user.clear(input(/Price/));
        await user.type(input(/Price/), "35");
        cleanup();

        openPage(undefined, {}, "/onboarding?step=4");

        await screen.findByText("Step 4 of 4");
        expect(
            (await screen.findByLabelText<HTMLInputElement>(/Price/)).value,
        ).toBe("35");
    });

    it("keeps the half typed contacts after a reload", async () => {
        const { user } = await goToContacts();
        await user.type(input("Your name"), "Maria M");
        cleanup();

        openPage(undefined, {}, "/onboarding?step=2");

        expect(
            (await screen.findByLabelText<HTMLInputElement>("Your name")).value,
        ).toBe("Maria M");
    });

    it("keeps the half typed name of the studio after a reload", async () => {
        const { user } = openPage();
        await click(user, "radio", "Nails");
        await user.type(screen.getByLabelText("Studio name"), "Mar");
        cleanup();

        openPage();

        expect(
            (await screen.findByLabelText<HTMLInputElement>("Studio name"))
                .value,
        ).toBe("Mar");
    });

    it("keeps the added services after a reload", async () => {
        await goToReadyServices();
        cleanup();

        openPage(undefined, {}, "/onboarding?step=4");

        await screen.findByText("Step 4 of 4");
        expect(names()).toEqual(["Pedicure"]);
    });

    it("does not offer the ready-made services again after coming back", async () => {
        const { user } = await goToReadyServices();
        const offered = () =>
            screen.queryByRole("button", { name: "Start with examples" });

        await click(user, "button", "Back");
        await click(user, "button", "Skip for now");
        await screen.findByText("Step 4 of 4");
        expect(offered()).toBeNull();
        cleanup();
        openPage(undefined, {}, "/onboarding?step=4");

        await screen.findByText("Step 4 of 4");
        expect(names()).toEqual(["Pedicure"]);
        expect(offered()).toBeNull();
    });

    it("keeps a removed service removed after a reload", async () => {
        const { user } = await goToServices();
        await click(user, "button", "+ Add a service");
        await user.type(screen.getByLabelText("Service name"), "Gel");
        await click(user, "button", "Remove");
        cleanup();

        openPage(undefined, {}, "/onboarding?step=4");

        await screen.findByText("Step 4 of 4");
        expect(names()).toEqual([]);
    });

    it("forgets what was typed once the studio is created", async () => {
        const { user } = await goToServices();

        await click(user, "button", "Create studio");

        await screen.findByText("Went to /");
        expect(sessionStorage.length).toBe(0);
    });

    it("returns to the first step when the name is reserved", async () => {
        const { user } = await goToServices(() =>
            Response.json({ code: "SLUG_RESERVED" }, { status: 409 }),
        );

        await click(user, "button", "Create studio");

        expect(
            await screen.findByText("This name is not available."),
        ).toBeTruthy();
        expect(input("Studio name").value).toBe("Maria");
    });

    it("shows what the server says is wrong with the phone", async () => {
        const { user } = await goToServices(() =>
            Response.json(
                {
                    fieldErrors: [
                        {
                            field: "contacts.phone",
                            message: "Phone is not valid.",
                        },
                    ],
                },
                { status: 400 },
            ),
        );

        await click(user, "button", "Create studio");

        expect(await screen.findByText("Phone is not valid.")).toBeTruthy();
        expect(screen.getByText("Step 2 of 4")).toBeTruthy();
    });
});
