import { renderToString } from "react-dom/server";
import App from "./App";
import type { Locale } from "./i18n";

export function render(locale: Locale = "zh"): string {
  return renderToString(<App initialLocale={locale} />);
}
