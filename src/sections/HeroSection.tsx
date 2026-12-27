import { ArrowDownToLine, CirclePlay, ExternalLink, Play } from "lucide-react";
import { useState } from "react";
import type { Theme } from "../hooks/useTheme";
import { useI18n } from "../i18n";
import { trackSiteEvent } from "../utils/telemetry";

interface HeroSectionProps {
  theme: Theme;
}

const BILIBILI_VIDEO_URL = "https://www.bilibili.com/video/BV1vhS7zUECh/";

export function HeroSection({ theme: _theme }: HeroSectionProps) {
  const { copy } = useI18n();
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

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

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 pt-10 pb-12 sm:pt-18 sm:pb-24">
        <div className="max-w-5xl">
          <div className="inline-flex items-start sm:items-center gap-2.5 text-xs sm:text-sm font-medium text-[var(--text-secondary)] mb-4 sm:mb-6 leading-snug">
            <span className="mt-1 sm:mt-0 h-2 w-2 shrink-0 bg-[var(--accent-emerald)]" />
            <span>{copy.hero.badge}</span>
          </div>

          <h1
            className="font-bold tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(2.2rem, 5.4vw, 4.75rem)",
              lineHeight: 1.1,
              letterSpacing: "-0.028em",
            }}
          >
            {copy.hero.titleLine1}
            <br />
            <span style={{ color: "var(--accent-emerald)" }}>{copy.hero.titleLine2}</span>
          </h1>

          <p className="mt-4 sm:mt-6 max-w-[56ch] text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {copy.hero.subtitle}
          </p>

          <div className="mt-6 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
            <a
              href="https://app.keytrace.me/"
              target="_blank"
              rel="noopener"
              onClick={() => trackSiteEvent("cta_practice")}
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

            <a
              href={BILIBILI_VIDEO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3 py-3 text-base font-medium text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              <CirclePlay aria-hidden="true" className="h-5 w-5 text-[var(--accent-emerald)]" />
              <span>{copy.hero.videoCta}</span>
              <span className="text-sm tabular-nums text-[var(--text-secondary)]">1:28</span>
            </a>
          </div>
        </div>

        {/* Official 88-second Film Stage — zero MP4 preload until clicked */}
        <div
          className="mt-8 sm:mt-12 overflow-hidden border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            boxShadow: "var(--shadow-stage)",
          }}
        >
          <div className="relative aspect-video w-full bg-[#0d0d0d]">
            {isPlayingVideo ? (
              <video
                src="/media/keytrace-official.mp4"
                poster="/media/keytrace-official-poster.webp"
                width={1920}
                height={1080}
                controls
                autoPlay
                playsInline
                preload="auto"
                aria-label={copy.hero.videoOverlayTitle}
                className="block h-full w-full object-cover"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsPlayingVideo(true)}
                aria-label={`${copy.hero.videoOverlayTitle} (1:28)`}
                className="group relative block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-emerald)]"
              >
                <img
                  src="/media/keytrace-official-poster.webp"
                  width={1920}
                  height={1080}
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  alt={copy.hero.videoStageCaption}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
                />
                {/* Subtle scrim ensuring high contrast for the centered play trigger */}
                <div
                  className="absolute inset-0 transition-opacity duration-200 group-hover:opacity-90"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(12,12,12,0.16) 0%, rgba(12,12,12,0.34) 55%, rgba(12,12,12,0.68) 100%)",
                  }}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                  <span
                    className="keycap-btn inline-flex h-14 w-14 sm:h-18 sm:w-18 items-center justify-center rounded-[2px] border transition-transform duration-200 group-hover:scale-105"
                    style={{
                      backgroundColor: "rgba(18, 18, 18, 0.88)",
                      borderColor: "#34D399",
                      color: "#34D399",
                    }}
                  >
                    <Play className="h-6 w-6 sm:h-8 sm:w-8 fill-current ml-0.5" />
                  </span>
                  <span className="mt-3 sm:mt-4 inline-flex items-center gap-2 rounded-[2px] bg-[#121212]/85 px-3.5 py-1.5 text-sm sm:text-base font-semibold text-[#E8E6E3] border border-[#3d3d3d]">
                    <span>{copy.hero.videoOverlayTitle}</span>
                    <span className="font-mono text-xs sm:text-sm tabular-nums text-[#34D399]">
                      1:28
                    </span>
                  </span>
                  <span className="mt-2 hidden sm:inline-block text-sm text-[#d4d1cb] drop-shadow">
                    {copy.hero.videoOverlaySub}
                  </span>
                </div>
              </button>
            )}
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <span className="h-2 w-2 shrink-0 bg-[var(--accent-emerald)]" />
              <span className="font-medium text-[var(--text-primary)]">
                {copy.hero.videoStageCaption}
              </span>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">1:28</span>
            </div>

            <a
              href={BILIBILI_VIDEO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <span>{copy.hero.videoBilibiliAlt}</span>
              <ExternalLink className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
            </a>
          </div>
        </div>

        {/* Full-width 3-column architectural hairline strip matching stage width */}
        <div
          className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 border-y divide-y sm:divide-y-0 sm:divide-x"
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
      </div>
    </section>
  );
}
