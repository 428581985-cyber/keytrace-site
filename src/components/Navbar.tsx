import { ExternalLink, Github, Languages, MessageSquarePlus, Moon, Star, Sun } from "lucide-react";
import {
  formatStarCount,
  STAR_DISPLAY_THRESHOLD,
  useRepoStars,
} from "../hooks/useRepoStars";
import type { Theme } from "../hooks/useTheme";
import { useI18n } from "../i18n";

const ISSUES_URL = "https://github.com/428581985-cyber/keytrace-web/issues";

interface NavbarProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const { locale, copy } = useI18n();
  const targetLocaleHref = locale === "zh" ? "/en/" : "/";
  const targetLocaleHrefLang = locale === "zh" ? "en" : "zh-CN";
  const stars = useRepoStars();
  const showStarCount = stars !== null && stars >= STAR_DISPLAY_THRESHOLD;

  const links = [
    { href: "#attribution", label: copy.nav.attribution },
    { href: "#practice", label: copy.nav.practice },
    { href: "#showcase", label: copy.nav.showcase },
    { href: "#privacy", label: copy.nav.privacy },
    { href: "#download", label: copy.nav.download },
    { href: "#faq", label: copy.nav.faq },
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: "var(--bg-glass)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
        <a href="#top" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
          <img
            src="/keytrace.svg"
            alt="KeyTrace"
            className="h-6 w-6 sm:h-7 sm:w-7 rounded-[2px] transition-transform duration-150 group-hover:scale-105"
          />
          <span className="font-semibold tracking-tight text-sm sm:text-base text-[var(--text-primary)]">
            KeyTrace
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-[2px] px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <a
            href={targetLocaleHref}
            hrefLang={targetLocaleHrefLang}
            className="keycap-btn inline-flex h-8 sm:h-9 items-center gap-1 rounded-[2px] border px-2 sm:px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
            aria-label={locale === "zh" ? "Switch to English" : "切换到简体中文"}
          >
            <Languages className="hidden sm:inline h-3.5 w-3.5" />
            <span className="font-mono">{copy.nav.langSwitch}</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            className="keycap-btn inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-[2px] border text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
            title={theme === "dark" ? copy.nav.themeToLight : copy.nav.themeToDark}
            aria-label={theme === "dark" ? copy.nav.themeToLight : copy.nav.themeToDark}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="https://github.com/428581985-cyber/keytrace-web"
            target="_blank"
            rel="noreferrer"
            className="keycap-btn group inline-flex h-8 w-8 sm:w-auto sm:h-9 items-center justify-center gap-1.5 rounded-[2px] border sm:px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
            title={copy.nav.starTitle}
            aria-label={copy.nav.starTitle}
          >
            <Github className="h-3.5 w-3.5 shrink-0" />
            <Star className="hidden sm:inline h-3.5 w-3.5 shrink-0 text-amber-400/80 transition-colors group-hover:text-amber-400 group-hover:fill-amber-400" />
            <span className="hidden sm:inline">{copy.nav.star}</span>
            {showStarCount && (
              <>
                <span
                  className="hidden sm:inline h-3.5 w-px"
                  style={{ backgroundColor: "var(--border-strong)" }}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline font-mono text-[11px] tabular-nums text-[var(--text-primary)]">
                  {formatStarCount(stars)}
                </span>
              </>
            )}
          </a>

          <a
            href={ISSUES_URL}
            target="_blank"
            rel="noreferrer"
            className="keycap-btn inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-[2px] border px-2 sm:px-3.5 text-xs sm:text-sm font-medium whitespace-nowrap"
            style={{
              backgroundColor: "var(--accent-emerald-soft)",
              borderColor: "var(--accent-emerald-border)",
              color: "var(--accent-emerald)",
            }}
          >
            <MessageSquarePlus className="h-3.5 w-3.5 shrink-0" />
            <span>{copy.nav.feedback}</span>
            <ExternalLink className="hidden sm:inline h-3 w-3 shrink-0 opacity-75" />
          </a>
        </div>
      </div>
    </header>
  );
}
