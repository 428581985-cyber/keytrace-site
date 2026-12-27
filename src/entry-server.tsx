import { renderToString } from "react-dom/server";
import App from "./App";
import type { Locale } from "./i18n";

export function render(path = "/", locale?: Locale): string {
  return renderToString(<App initialPath={path} initialLocale={locale} />);
}
