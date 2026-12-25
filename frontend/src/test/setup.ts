import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom does not implement modal dialogs
HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
};

// present already, so sending a request does not first ask the server for it
document.cookie = "XSRF-TOKEN=test";

window.matchMedia ??= () => ({ matches: false }) as MediaQueryList;

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});
