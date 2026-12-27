import { I18nProvider, type Locale } from "./i18n";
import { ChineseTypingPage } from "./pages/ChineseTypingPage";
import { HomePage } from "./pages/HomePage";
import { ShuangpinPage } from "./pages/ShuangpinPage";
import { WeakKeysPage } from "./pages/WeakKeysPage";

export function normalizeSitePath(rawPath?: string): string {
  const path =
    rawPath ?? (typeof window !== "undefined" ? window.location.pathname : "/");
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed.toLowerCase();
}

export default function App({
  initialLocale,
  initialPath,
}: {
  initialLocale?: Locale;
  initialPath?: string;
} = {}) {
  const path = normalizeSitePath(initialPath);

  if (path === "/weak-keys") {
    return (
      <I18nProvider initialLocale="zh">
        <WeakKeysPage />
      </I18nProvider>
    );
  }
  if (path === "/chinese-typing") {
    return (
      <I18nProvider initialLocale="zh">
        <ChineseTypingPage />
      </I18nProvider>
    );
  }
  if (path === "/shuangpin") {
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage />
      </I18nProvider>
    );
  }
  if (path === "/shuangpin/xiaohe") {
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage initialScheme="xiaohe" />
      </I18nProvider>
    );
  }
  if (path === "/shuangpin/ziranma") {
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage initialScheme="ziranma" />
      </I18nProvider>
    );
  }
  if (path === "/shuangpin/shoudao") {
    return (
      <I18nProvider initialLocale="zh">
        <ShuangpinPage initialScheme="shoudao" />
      </I18nProvider>
    );
  }

  return (
    <I18nProvider initialLocale={initialLocale}>
      <HomePage />
    </I18nProvider>
  );
}
