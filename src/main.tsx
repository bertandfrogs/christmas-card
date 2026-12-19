import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import "@fontsource-variable/edu-nsw-act-foundation";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/besley";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
