import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Theme } from "../hooks/useTheme";
import type { Locale } from "../i18n";
import { useI18n } from "../i18n";

interface ShowcaseSectionProps {
  theme: Theme;
}

type Dimensions = readonly [number, number];

const SLICE_DIMENSIONS: Record<string, { zh: Dimensions; en: Dimensions }> = {
  "monitor-summary": { zh: [1604, 1334], en: [1604, 1334] },
  "monitor-weak": { zh: [1604, 1204], en: [1604, 1292] },
  "monitor-apps": { zh: [1604, 738], en: [1604, 738] },
  "monitor-corrections": { zh: [1604, 752], en: [1604, 752] },
  "profile-summary": { zh: [1604, 1004], en: [1604, 1066] },
  "profile-mastery": { zh: [1604, 1550], en: [1604, 1550] },
  "profile-trends": { zh: [1604, 1852], en: [1604, 1852] },
  "profile-calendar": { zh: [1604, 1312], en: [1604, 1312] },
  "profile-shuangpin-demo": { zh: [824, 456], en: [824, 456] },
  "desktop-hud-demo": { zh: [1200, 500], en: [1200, 500] },
  "desktop-native": { zh: [1232, 588], en: [1232, 588] },
};

function getSliceDimensions(
  tabId: "monitor" | "profile" | "desktop",
  anchorId: string,
  locale: Locale,
): Dimensions {
  const entry = SLICE_DIMENSIONS[`${tabId}-${anchorId}`];
  if (!entry) return [1604, 1000];
  return entry[locale];
}

function getSliceSrc(
  tabId: "monitor" | "profile" | "desktop",
  anchorId: string,
  locale: Locale,
  theme: Theme,
): string {
  if (tabId === "desktop") {
    return anchorId === "hud-demo"
      ? "/screenshots/mini-hud-demo.mp4"
      : "/screenshots/desktop-main-hud-dark.webp";
  }
  if (tabId === "profile" && anchorId === "shuangpin-demo") {
    return "/screenshots/web-trainer-demo.mp4";
  }
  return `/screenshots/showcase-${tabId}-${anchorId}-${locale}-${theme}.webp`;
}

export function ShowcaseSection({ theme }: ShowcaseSectionProps) {
  const { copy, locale } = useI18n();
  const s = copy.showcase;

  const [activeTabId, setActiveTabId] = useState<"monitor" | "profile" | "desktop">("desktop");
  const [activePanelIdx, setActivePanelIdx] = useState(0);
  const [animateSlide, setAnimateSlide] = useState(false);
  const [stageWidth, setStageWidth] = useState(0);
  const [isNearShowcase, setIsNearShowcase] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const tab = s.tabs.find((t) => t.id === activeTabId) ?? s.tabs[0];
  const clampedIdx = Math.min(activePanelIdx, tab.anchors.length - 1);

  // Lazy-activate showcase image rendering & active-tab preloading only when approaching #showcase
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isNearShowcase) return;
    if (typeof IntersectionObserver === "undefined") {
      setIsNearShowcase(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearShowcase(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isNearShowcase]);

  // Measure left stage width accurately without jumping during window resize
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth > 0) {
        setAnimateSlide(false);
        setStageWidth(nextWidth);
      }
    };

    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Once near #showcase, preload only the ACTIVE tab's slices for current (locale, theme)
  useEffect(() => {
    if (!isNearShowcase) return;
    const preloaded: HTMLImageElement[] = [];
    for (const a of tab.anchors) {
      const src = getSliceSrc(tab.id, a.id, locale, theme);
      if (src.endsWith(".mp4")) continue;
      const img = new Image();
      img.src = src;
      preloaded.push(img);
    }
    return () => {
      preloaded.length = 0;
    };
  }, [isNearShowcase, tab, locale, theme]);

  const handleSelectTab = (id: "monitor" | "profile" | "desktop") => {
    setAnimateSlide(false);
    setActiveTabId(id);
    setActivePanelIdx(0);
  };

  const handleStepPanel = (nextIdx: number) => {
    setAnimateSlide(true);
    setActivePanelIdx(nextIdx);
  };

  const activeAnchor = tab.anchors[clampedIdx] ?? tab.anchors[0];
  const activeSrc = getSliceSrc(tab.id, activeAnchor.id, locale, theme);
  const showLocaleVideoNote = locale === "en" && activeSrc.endsWith(".mp4");
  const [activeW, activeH] = getSliceDimensions(tab.id, activeAnchor.id, locale);

  const slideHeights = tab.anchors.map((a) => {
    const [w, h] = getSliceDimensions(tab.id, a.id, locale);
    return stageWidth > 0 ? stageWidth * (h / w) : 0;
  });
  const targetHeight = slideHeights[clampedIdx] ?? 0;
  const offsetY = slideHeights.slice(0, clampedIdx).reduce((sum, h) => sum + h, 0);

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="border-b py-12 sm:py-24"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-6">
          <h2 className="text-2xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.16]">
            {s.title}
          </h2>

          {/* Top tab selector */}
          <div className="flex flex-wrap gap-2">
            {s.tabs.map((t) => {
              const active = t.id === tab.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTab(t.id)}
                  className="keycap-btn rounded-[2px] border px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold"
                  style={{
                    backgroundColor: active ? "var(--accent-emerald-soft)" : "var(--bg-surface)",
                    borderColor: active ? "var(--accent-emerald-border)" : "var(--border-strong)",
                    color: active ? "var(--accent-emerald)" : "var(--text-secondary)",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile-first compact top slice switcher (<1024px only; avoids scrolling past tall image) */}
        {tab.anchors.length > 1 && (
          <div
            className="mt-6 lg:hidden grid grid-cols-2 border-t border-l"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {tab.anchors.map((anchor, idx) => {
              const active = idx === clampedIdx;
              return (
                <button
                  key={anchor.id}
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => handleStepPanel(idx)}
                  className="flex items-center gap-2 border-r border-b px-3 py-2.5 text-left transition-colors"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: active ? "var(--bg-elevated)" : "transparent",
                    boxShadow: active ? "inset 0 -2px 0 var(--accent-emerald)" : "none",
                  }}
                >
                  <span
                    className="font-mono text-xs font-semibold tabular-nums"
                    style={{ color: active ? "var(--accent-emerald)" : "var(--text-muted)" }}
                  >
                    {anchor.num}
                  </span>
                  <span
                    className="text-xs sm:text-sm font-medium truncate"
                    style={{ color: active ? "var(--text-primary)" : "var(--text-secondary)" }}
                  >
                    {anchor.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 9 cols aspect-locked vertical slide track + 3 cols sticky desktop navigation rail */}
        <div className="mt-4 lg:mt-10 grid gap-6 lg:grid-cols-12 items-start">
          <div
            data-active-panel={activeAnchor.id}
            className="min-w-0 lg:col-span-9 border overflow-hidden"
            style={{
              backgroundColor:
                tab.id !== "desktop" && theme === "light" ? "#f4f0f0" : "#333333",
              borderColor: "var(--border-strong)",
              boxShadow: "var(--shadow-stage)",
            }}
          >
            {/* Outer clip viewport locked to exact active slice height */}
            <div
              ref={viewportRef}
              className="w-full overflow-hidden"
              style={
                stageWidth > 0
                  ? {
                      height: `${Math.round(targetHeight)}px`,
                      transition: animateSlide
                        ? "height 380ms cubic-bezier(0.22, 1, 0.36, 1)"
                        : "none",
                    }
                  : { aspectRatio: `${activeW} / ${activeH}` }
              }
            >
              {/* Vertical stack track simulating smooth wheel scroll across slices */}
              <div
                data-slide-track="true"
                style={{
                  transform:
                    stageWidth > 0
                      ? `translate3d(0, -${Math.round(offsetY)}px, 0)`
                      : "none",
                  transition: animateSlide
                    ? "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)"
                    : "none",
                  willChange: "transform",
                }}
              >
                {tab.anchors.map((anchor, idx) => {
                  const [w, h] = getSliceDimensions(tab.id, anchor.id, locale);
                  const src = getSliceSrc(tab.id, anchor.id, locale, theme);
                  return (
                    <div
                      key={`${tab.id}-${anchor.id}`}
                      className="w-full overflow-hidden"
                      style={{ aspectRatio: `${w} / ${h}` }}
                    >
                      {isNearShowcase && (
                        src.endsWith(".mp4") ? (
                          <video
                            src={src}
                            width={w}
                            height={h}
                            autoPlay
                            loop
                            muted
                            playsInline
                            preload="auto"
                            aria-label={`${tab.label} - ${anchor.label}`}
                            className="w-full h-full block object-cover"
                          />
                        ) : (
                          <img
                            src={src}
                            width={w}
                            height={h}
                            loading={idx === clampedIdx ? "eager" : "lazy"}
                            decoding="async"
                            alt={`${tab.label} - ${anchor.label}`}
                            className="w-full h-full block object-cover"
                          />
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Discrete stepping footer bar */}
            {tab.anchors.length > 1 && (
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-t px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono font-semibold tabular-nums text-[var(--accent-emerald)]">
                    {activeAnchor.num} / 0{tab.anchors.length}
                  </span>
                  <span className="hidden sm:inline text-[var(--text-muted)]">
                    {showLocaleVideoNote ? s.videoLocaleNote : s.wheelHint}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={clampedIdx === 0}
                    onClick={() => handleStepPanel(Math.max(0, clampedIdx - 1))}
                    className="keycap-btn inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] disabled:opacity-35"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-strong)",
                    }}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>{s.prevBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={clampedIdx >= tab.anchors.length - 1}
                    onClick={() =>
                      handleStepPanel(Math.min(tab.anchors.length - 1, clampedIdx + 1))
                    }
                    className="keycap-btn inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] disabled:opacity-35"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-strong)",
                    }}
                  >
                    <span>{s.nextBtn}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Desktop sticky navigation rail (hidden on mobile where top bar handles switching) */}
          <nav
            aria-label={s.title}
            className="hidden lg:block min-w-0 lg:col-span-3 lg:sticky lg:top-24 self-start border-y divide-y"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {tab.anchors.map((anchor, idx) => {
              const active = idx === clampedIdx;
              return (
                <button
                  key={anchor.id}
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => handleStepPanel(idx)}
                  className="w-full flex items-center gap-3.5 px-4 py-5 text-left transition-colors hover:bg-[var(--bg-elevated)]"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: active ? "var(--bg-elevated)" : "transparent",
                    boxShadow: active ? "inset 3px 0 0 var(--accent-emerald)" : "none",
                  }}
                >
                  <span
                    className="font-mono text-sm font-semibold tabular-nums"
                    style={{ color: active ? "var(--accent-emerald)" : "var(--text-muted)" }}
                  >
                    {anchor.num}
                  </span>
                  <span
                    className="text-lg font-medium"
                    style={{ color: active ? "var(--text-primary)" : "var(--text-secondary)" }}
                  >
                    {anchor.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}
