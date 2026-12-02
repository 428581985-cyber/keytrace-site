import { ArrowDownToLine, Play } from "lucide-react";
import { useEffect, useState } from "react";
import type { Theme } from "../hooks/useTheme";
import { useI18n } from "../i18n";

interface HeroSectionProps {
  theme: Theme;
}

export function HeroSection({ theme }: HeroSectionProps) {
  const { copy, locale } = useI18n();
  const [mountedThemes, setMountedThemes] = useState<Set<Theme>>(() => new Set([theme]));

  useEffect(() => {
    setMountedThemes((prev) => {
      if (prev.has(theme)) return prev;
      const next = new Set(prev);
      next.add(theme);
      return next;
    });
  }, [theme]);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b bg-dot-matrix"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      {/* Subtle static ambient spotlight — zero mousemove re-renders */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(760px circle at 50% 18%, var(--spotlight-color), transparent 64%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 pt-10 pb-12 sm:pt-20 sm:pb-24">
        <div className="max-w-5xl">
          <div className="inline-flex items-start sm:items-center gap-2.5 text-xs sm:text-sm font-medium text-[var(--text-secondary)] mb-4 sm:mb-6 leading-snug">
            <span className="mt-1 sm:mt-0 h-2 w-2 shrink-0 bg-[var(--accent-emerald)]" />
            <span>{copy.hero.badge}</span>
          </div>

          <h1
            className="font-bold tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(2.1rem, 5.4vw, 4.75rem)",
              lineHeight: 1.1,
              letterSpacing: "-0.028em",
            }}
          >
            {copy.hero.titleLine1}
            <br />
            <span style={{ color: "var(--accent-emerald)" }}>{copy.hero.titleLine2}</span>
          </h1>

          <p className="mt-4 sm:mt-6 max-w-[54ch] text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {copy.hero.subtitle}
          </p>

          <div className="mt-6 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
            <a
              href="https://app.keytrace.me/"
              target="_blank"
              rel="noreferrer"
              className="cta-primary inline-flex items-center justify-center gap-2 rounded-[2px] px-6 py-3 text-base font-semibold"
            >
              <Play className="h-4 w-4" />
              <span>{copy.hero.practiceOnlineCta}</span>
            </a>

            <a
              href="#download"
              className="keycap-btn inline-flex items-center justify-center gap-2 rounded-[2px] border px-5 py-3 text-base font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
              }}
            >
              <ArrowDownToLine className="h-4 w-4 text-[var(--accent-emerald)]" />
              <span>{copy.hero.primaryCta}</span>
            </a>
          </div>
        </div>

        {/* Full-width 3-column architectural hairline strip matching screenshot width */}
        <div
          className="mt-8 sm:mt-14 grid grid-cols-1 sm:grid-cols-3 border-y divide-y sm:divide-y-0 sm:divide-x"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          {copy.hero.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="px-4 py-3.5 sm:px-7 sm:py-6"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="text-base sm:text-xl font-bold text-[var(--text-primary)]">
                {pillar.title}
              </div>
              <div className="mt-1 text-sm sm:text-base text-[var(--text-secondary)]">
                {pillar.desc}
              </div>
            </div>
          ))}
        </div>

        {/* Sharp full-width Theme-Synced Product Stage — strictly 1 WebP fetched initially */}
        <div
          className="mt-6 sm:mt-8 overflow-hidden border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            boxShadow: "var(--shadow-stage)",
          }}
        >
          <div className="relative aspect-[16/9] w-full bg-[#121212]">
            {(["dark", "light"] as const).map((imgTheme) => {
              if (!mountedThemes.has(imgTheme)) return null;
              const isActive = theme === imgTheme;
              return (
                <img
                  key={`${locale}-${imgTheme}`}
                  src={`/screenshots/hero-practice-${locale}-${imgTheme}.webp`}
                  width={2720}
                  height={1530}
                  fetchPriority={isActive ? "high" : "low"}
                  loading="eager"
                  decoding="async"
                  alt={imgTheme === "dark" ? "KeyTrace Web Dark Mode" : "KeyTrace Web Light Mode"}
                  className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300"
                  style={{ opacity: isActive ? 1 : 0 }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
