import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import "./styles.css";
import { Layout } from "./components/Layout";
import { CalendarPage } from "./pages/CalendarPage";
import { SettingsPage } from "./pages/SettingsPage";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import { AuthLayout } from "./features/auth/AuthLayout";
import { VerifyEmailPage } from "./features/auth/VerifyEmailPage";
import { RequireStudio } from "./features/onboarding/RequireStudio";
import { UnauthorizedError } from "./api/client";
import { Loading } from "./components/PageStatus";
import { ContactsPage } from "./features/onboarding/ContactsPage";

// A 401 will not get better by retrying, so it is shown at once; other errors are retried twice.
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: (failureCount, error) =>
                !(error instanceof UnauthorizedError) && failureCount < 2,
        },
    },
});
const ServicesPage = lazy(() =>
    import("./features/services/ServicesPage").then((m) => ({
        default: m.ServicesPage,
    })),
);
const OnboardingPage = lazy(() =>
    import("./features/onboarding/OnboardingPage").then((m) => ({
        default: m.OnboardingPage,
    })),
);
const SampleServicesPage = lazy(() =>
    import("./features/onboarding/SampleServicesPage").then((m) => ({
        default: m.SampleServicesPage,
    })),
);
createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <BrowserRouter basename="/app">
                <Suspense fallback={<Loading />}>
                    <Routes>
                        <Route element={<AuthLayout />}>
                            <Route path="/login" element={<LoginPage />} />
                            <Route
                                path="/register"
                                element={<RegisterPage />}
                            />
                        </Route>
                        <Route element={<RequireAuth />}>
                            <Route
                                path="/verify-email"
                                element={<VerifyEmailPage />}
                            />
                            <Route
                                path="/onboarding"
                                element={<OnboardingPage />}
                            />
                            <Route element={<RequireStudio />}>
                                <Route
                                    path="/onboarding/services"
                                    element={<SampleServicesPage />}
                                />
                                <Route
                                    path="/onboarding/contacts"
                                    element={<ContactsPage />}
                                />
                                <Route element={<Layout />}>
                                    <Route
                                        path="/"
                                        element={<DashboardPage />}
                                    />
                                    <Route
                                        path="/calendar"
                                        element={<CalendarPage />}
                                    />
                                    <Route
                                        path="/services"
                                        element={<ServicesPage />}
                                    />
                                    <Route
                                        path="/settings"
                                        element={<SettingsPage />}
                                    />
                                </Route>
                            </Route>
                        </Route>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </QueryClientProvider>
    </StrictMode>,
);
