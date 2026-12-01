import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { enCopy } from "./en";
import { zhCopy, type SiteCopy } from "./zh";

export type Locale = "zh" | "en";

const STORAGE_KEY = "keytrace-locale";

interface I18nContextValue {
  locale: Locale;
  copy: SiteCopy;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "zh") return saved;
  } catch {
    // ignore
  }
  return "zh";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(readInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
  }, [locale]);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "zh" ? "en" : "zh"));
  }, []);

  const copy = locale === "zh" ? zhCopy : enCopy;

  return (
    <I18nContext.Provider value={{ locale, copy, toggleLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
