import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";

const STORAGE_KEY = "keytrace-theme";

export function useTheme() {
  // Always start with "dark" so client hydration matches prerendered HTML cleanly;
  // the inline script in index.html already sets [data-theme] before first paint.
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light") {
      setThemeState("light");
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore storage errors in restricted contexts
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
