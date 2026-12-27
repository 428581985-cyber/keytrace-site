import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { enCopy } from "./en";
import { zhCopy, type SiteCopy } from "./zh";

export type Locale = "zh" | "en";

const STORAGE_KEY = "keytrace-locale";
const ZH_TITLE = "KeyTrace - 免费在线打字练习，支持中文、英文、双拼与错键训练";
const EN_TITLE = "KeyTrace - Free Adaptive Online Typing Practice & Weak-Key Analysis";

interface I18nContextValue {
  locale: Locale;
  appUrl: string;
  copy: SiteCopy;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function resolveInitialLocale(initialLocale?: Locale): Locale {
  if (initialLocale === "zh" || initialLocale === "en") {
    return initialLocale;
  }
  if (typeof window !== "undefined") {
    if (/^\/en(\/|$)/i.test(window.location.pathname)) {
      return "en";
    }
  }
  return "zh";
}

export function I18nProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocale] = useState<Locale>(() => resolveInitialLocale(initialLocale));

  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    document.title = locale === "zh" ? ZH_TITLE : EN_TITLE;
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
  }, [locale]);

  useEffect(() => {
    const onPopState = () => {
      setLocale(/^\/en(\/|$)/i.test(window.location.pathname) ? "en" : "zh");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => {
      const next: Locale = prev === "zh" ? "en" : "zh";
      try {
        const hash = window.location.hash || "";
        const nextPath = next === "en" ? "/en/" : "/";
        if (window.location.pathname !== nextPath) {
          window.history.pushState(null, "", `${nextPath}${hash}`);
        }
      } catch {
        // ignore history errors
      }
      return next;
    });
  }, []);

  const copy = locale === "zh" ? zhCopy : enCopy;
  const appUrl =
    locale === "en" ? "https://app.keytrace.me/en/" : "https://app.keytrace.me/";

  return (
    <I18nContext.Provider value={{ locale, appUrl, copy, toggleLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
