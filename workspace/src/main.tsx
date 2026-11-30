import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/motion.css";
import "./styles/about.css";

if (new URLSearchParams(location.search).has("pixel")) document.documentElement.classList.add("pixel-mode");
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
