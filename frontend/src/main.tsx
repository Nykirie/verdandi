import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter, Navigate, Route, Routes} from "react-router";
import {MePage} from "./MePage";
import {LoginPage} from "./LoginPage";
import {RegisterPage} from "./RegisterPage";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
      <BrowserRouter basename="/app">
      <Routes>
          <Route path="/login" element={<LoginPage/>}/>
          <Route path="/register" element={<RegisterPage/>}/>
          <Route path="/me" element={<MePage/>}/>
          <Route path="*" element={<Navigate to="/login" replace/>}/>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
