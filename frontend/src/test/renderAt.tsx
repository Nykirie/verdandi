import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";

function Elsewhere() {
    return <p>Went to {useLocation().pathname}</p>;
}

/** Shows a page at its address; leaving it prints where the user ended up. */
export function renderAt(path: string, page: ReactNode, url = path) {
    render(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter initialEntries={[url]}>
                <Routes>
                    <Route path={path} element={page} />
                    <Route path="*" element={<Elsewhere />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>,
    );
    return userEvent.setup();
}
