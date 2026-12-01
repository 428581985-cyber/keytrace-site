import { ArrowDownToLine, Play } from "lucide-react";
import { useState, type MouseEvent } from "react";
import type { Theme } from "../hooks/useTheme";
import { useI18n } from "../i18n";

interface HeroSectionProps {
  theme: Theme;
}

export function HeroSection({ theme }: HeroSectionProps) {
  const { copy, locale } = useI18n();
  const [spot, setSpot] = useState({ x: 50, y: 24 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y });
  };

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden border-b bg-dot-matrix"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      {/* Subtle cursor-following spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(720px circle at ${spot.x}% ${spot.y}%, var(--spotlight-color), transparent 62%)`,
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 pt-16 pb-16 sm:pt-24 sm:pb-24">
        <div className="max-w-5xl">
          <div className="inline-flex items-center gap-2.5 text-sm font-medium text-[var(--text-secondary)] mb-6">
            <span className="h-2 w-2 bg-[var(--accent-emerald)]" />
            <span>{copy.hero.badge}</span>
          </div>

          <h1
            className="font-bold tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(2.9rem, 5.6vw, 4.85rem)",
              lineHeight: 1.08,
              letterSpacing: "-0.028em",
            }}
          >
            {copy.hero.titleLine1}
            <br />
            <span style={{ color: "var(--accent-emerald)" }}>{copy.hero.titleLine2}</span>
          </h1>

          <p className="mt-6 max-w-[54ch] text-lg sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {copy.hero.subtitle}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href="https://app.keytrace.me/"
              target="_blank"
              rel="noreferrer"
              className="cta-primary inline-flex items-center gap-2 rounded-[2px] px-6 py-3 text-base font-semibold"
            >
              <Play className="h-4 w-4" />
              <span>{locale === "zh" ? "在线直接练习" : "Practice Online"}</span>
            </a>

            <a
              href="#download"
              className="keycap-btn inline-flex items-center gap-2 rounded-[2px] border px-5 py-3 text-base font-medium text-[var(--text-primary)]"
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
          className="mt-14 grid grid-cols-1 sm:grid-cols-3 border-y divide-y sm:divide-y-0 sm:divide-x"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          {copy.hero.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="px-5 py-5 sm:px-7 sm:py-6"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                {pillar.title}
              </div>
              <div className="mt-1 text-sm sm:text-base text-[var(--text-secondary)]">
                {pillar.desc}
              </div>
            </div>
          ))}
        </div>

        {/* Sharp full-width Theme-Synced Product Stage */}
        <div
          className="mt-8 overflow-hidden border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            boxShadow: "var(--shadow-stage)",
          }}
        >
          <div className="relative aspect-[16/9] w-full bg-[#121212]">
            <img
              src={`/screenshots/hero-practice-${locale}-dark.png`}
              alt="KeyTrace Web Dark Mode"
              className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300"
              style={{ opacity: theme === "dark" ? 1 : 0 }}
            />
            <img
              src={`/screenshots/hero-practice-${locale}-light.png`}
              alt="KeyTrace Web Light Mode"
              className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300"
              style={{ opacity: theme === "light" ? 1 : 0 }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
