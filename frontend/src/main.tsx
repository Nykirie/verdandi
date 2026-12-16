import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {BrowserRouter, Navigate, Route, Routes} from "react-router";
import {UnauthorizedError} from "./api/api";
import {DashboardPage} from "./pages/DashboardPage";
import {LoginPage} from "./pages/LoginPage";
import {RegisterPage} from "./pages/RegisterPage";
import {RequireAuth} from "./components/RequireAuth";
import "./styles.css";

// A 401 will not get better by retrying, so it is shown at once; other errors are retried twice.
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: (failureCount, error) => !(error instanceof UnauthorizedError) && failureCount < 2,
        },
    },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename="/app">
      <Routes>
          <Route path="/login" element={<LoginPage/>}/>
          <Route path="/register" element={<RegisterPage/>}/>
          <Route element={<RequireAuth/>}><Route path="/" element={<DashboardPage/>}/></Route>
          <Route path="*" element={<Navigate to="/login" replace/>}/>
      </Routes>
    </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
