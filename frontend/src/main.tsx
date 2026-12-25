import { StrictMode } from "react";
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
import { ServicesPage } from "./features/services/ServicesPage";
import { SettingsPage } from "./pages/SettingsPage";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import { AuthLayout } from "./features/auth/AuthLayout";
import { OnboardingPage } from "./features/onboarding/OnboardingPage";
import { SampleServicesPage } from "./features/onboarding/SampleServicesPage";
import { VerifyEmailPage } from "./features/auth/VerifyEmailPage";
import { RequireStudio } from "./features/onboarding/RequireStudio";
import { UnauthorizedError } from "./api/client";

// A 401 will not get better by retrying, so it is shown at once; other errors are retried twice.
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: (failureCount, error) =>
                !(error instanceof UnauthorizedError) && failureCount < 2,
        },
    },
});

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <BrowserRouter basename="/app">
                <Routes>
                    <Route element={<AuthLayout />}>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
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
                            <Route element={<Layout />}>
                                <Route path="/" element={<DashboardPage />} />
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
            </BrowserRouter>
        </QueryClientProvider>
    </StrictMode>,
);
