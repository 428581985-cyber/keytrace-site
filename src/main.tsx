import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import App from "./App";
import "./index.css";

const rootEl = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

const hasPrerenderedHtml =
  rootEl.innerHTML.trim().length > 0 &&
  rootEl.innerHTML.trim() !== "<!--ssr-outlet-->";

if (hasPrerenderedHtml) {
  hydrateRoot(rootEl, app);
} else {
  createRoot(rootEl).render(app);
}
