import { StrictMode, type ReactElement } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import { I18nProvider } from "./i18n";
import "./index.css";

function normalizePathname(raw: string): string {
  const trimmed = raw.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed.toLowerCase();
}

async function resolveRouteElement(pathname: string): Promise<ReactElement> {
  const path = normalizePathname(pathname);
  if (path === "/weak-keys") {
    const { WeakKeysPage } = await import("./pages/WeakKeysPage");
    return (
      <I18nProvider initialLocale="zh">
        <WeakKeysPage />
      </I18nProvider>
    );
  }
  if (path === "/chinese-typing") {
    const { ChineseTypingPage } = await import("./pages/ChineseTypingPage");
    return (
      <I18nProvider initialLocale="zh">
        <ChineseTypingPage />
      </I18nProvider>
    );
  }
  if (
    path === "/shuangpin" ||
    path === "/shuangpin/xiaohe" ||
    path === "/shuangpin/ziranma" ||
    path === "/shuangpin/shoudao"
  ) {
    const { ShuangpinPage } = await import("./pages/ShuangpinPage");
    const initialScheme =
      path === "/shuangpin/xiaohe"
        ? "xiaohe"
        : path === "/shuangpin/ziranma"
          ? "ziranma"
          : path === "/shuangpin/shoudao"
            ? "shoudao"
            : undefined;
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage initialScheme={initialScheme} />
      </I18nProvider>
    );
  }
  const { HomePage } = await import("./pages/HomePage");
  return (
    <I18nProvider>
      <HomePage />
    </I18nProvider>
  );
}

async function bootstrap() {
  const rootEl = document.getElementById("root")!;
  const element = await resolveRouteElement(window.location.pathname);
  const tree = <StrictMode>{element}</StrictMode>;

  const hasPrerenderedHtml =
    rootEl.innerHTML.trim().length > 0 &&
    rootEl.innerHTML.trim() !== "<!--ssr-outlet-->";

  if (hasPrerenderedHtml) {
    hydrateRoot(rootEl, tree);
  } else {
    createRoot(rootEl).render(tree);
  }
}

void bootstrap();
