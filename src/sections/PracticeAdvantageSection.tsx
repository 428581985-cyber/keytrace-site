import { BookOpen, ChevronDown, ExternalLink, Play } from "lucide-react";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { useI18n } from "../i18n";
import type { PracticeModeId } from "../i18n/zh";
import { trackSiteEvent } from "../utils/telemetry";

const WHITEPAPER_URL =
  "https://github.com/428581985-cyber/keytrace-web/blob/main/docs/ALGORITHMS.md";

const SCOPE_STYLES = {
  emerald: {
    bg: "var(--accent-emerald-soft)",
    border: "var(--accent-emerald-border)",
    color: "var(--accent-emerald)",
  },
  amber: {
    bg: "var(--accent-amber-soft)",
    border: "var(--accent-amber-border)",
    color: "var(--accent-amber)",
  },
  neutral: {
    bg: "var(--bg-elevated)",
    border: "var(--border-strong)",
    color: "var(--text-secondary)",
  },
} as const;

export function PracticeAdvantageSection() {
  const { copy } = useI18n();
  const p = copy.practice;
  const [activeModeId, setActiveModeId] = useState<PracticeModeId>("quanpin");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const activeMode = p.modes.find((m) => m.id === activeModeId) ?? p.modes[0];
  const scopeStyle = SCOPE_STYLES[activeMode.scopeTone];

  const handlePointerEnter = (idx: number, e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      setActiveIdx(null);
      setHoveredIdx(idx);
    }
  };

  const handlePointerLeave = (idx: number, e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      setHoveredIdx((prev) => (prev === idx ? null : prev));
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    lastPointerTypeRef.current = e.pointerType;
  };

  const handleClick = (idx: number, e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail > 0 && lastPointerTypeRef.current === "mouse") {
      return;
    }
    setActiveIdx((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="practice"
      className="border-b py-12 sm:py-24"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.16]">
            {p.title}
          </h2>
          <p className="mt-3 sm:mt-4 text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {p.subtitle}
          </p>
        </div>

        {/* Part A: 5-Mode Real-Screen Showcase */}
        <div className="mt-8 sm:mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="text-sm font-medium text-[var(--text-muted)]">{p.modesTitle}</span>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={p.modesTitle}>
              {p.modes.map((m) => {
                const selected = m.id === activeMode.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveModeId(m.id)}
                    className="keycap-btn rounded-[2px] border px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold"
                    style={{
                      backgroundColor: selected
                        ? "var(--accent-emerald-soft)"
                        : "var(--bg-surface)",
                      borderColor: selected
                        ? "var(--accent-emerald-border)"
                        : "var(--border-strong)",
                      color: selected ? "var(--accent-emerald)" : "var(--text-secondary)",
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="grid grid-cols-1 lg:grid-cols-12 border-y divide-y lg:divide-y-0 lg:divide-x"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {/* Left: Cropped crisp real-mode screenshot (edge-to-edge, no white sidebars) */}
            <div
              className="lg:col-span-7 p-4 sm:p-6 flex items-center justify-center"
              style={{
                backgroundColor: "var(--bg-base)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div
                className="w-full overflow-hidden border bg-[#333333]"
                style={{ borderColor: "var(--border-strong)" }}
              >
                <img
                  key={activeMode.id}
                  src={activeMode.image}
                  width={activeMode.width}
                  height={activeMode.height}
                  loading="lazy"
                  decoding="async"
                  alt={`${activeMode.label} — ${activeMode.title}`}
                  className="block w-full h-auto"
                />
              </div>
            </div>

            {/* Right: Mode explanation & data-scope badge */}
            <div
              className="lg:col-span-5 flex flex-col justify-between p-5 sm:p-8"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div>
                <span
                  className="inline-block border px-2.5 py-1 text-xs font-semibold rounded-[2px]"
                  style={{
                    backgroundColor: scopeStyle.bg,
                    borderColor: scopeStyle.border,
                    color: scopeStyle.color,
                  }}
                >
                  {activeMode.scopeBadge}
                </span>

                <h3 className="mt-4 text-xl sm:text-3xl font-bold leading-snug text-[var(--text-primary)]">
                  {activeMode.title}
                </h3>

                <p className="mt-3.5 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                  {activeMode.desc}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <a
                  href="https://app.keytrace.me/"
                  target="_blank"
                  rel="noopener"
                  onClick={() => trackSiteEvent("cta_practice")}
                  className="keycap-btn inline-flex items-center justify-center gap-2 rounded-[2px] border px-4 py-2.5 text-sm sm:text-base font-semibold text-[var(--text-primary)]"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  <Play className="h-4 w-4 text-[var(--accent-emerald)]" />
                  <span>{p.tryModeCta}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Part B: 6 Core Advantages (desktop mouse hover auto-expand/collapse; mobile last-tap expand) */}
        <div className="mt-12 sm:mt-16">
          <h3 className="text-xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mb-5 sm:mb-6">
            {p.advantagesTitle}
          </h3>

          <div
            className="grid grid-cols-1 md:grid-cols-2 border-y divide-y"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {p.items.map((item, idx) => {
              const expanded = hoveredIdx === idx || activeIdx === idx;
              return (
                <div
                  key={item.title}
                  onPointerEnter={(e) => handlePointerEnter(idx, e)}
                  onPointerLeave={(e) => handlePointerLeave(idx, e)}
                  className={idx % 2 === 1 ? "md:border-l" : ""}
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onPointerDown={handlePointerDown}
                    onClick={(e) => handleClick(idx, e)}
                    className="w-full p-4 sm:p-8 text-left transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span
                          className="inline-block border px-2 py-0.5 text-xs font-medium rounded-[2px]"
                          style={{
                            backgroundColor: "var(--accent-emerald-soft)",
                            borderColor: "var(--accent-emerald-border)",
                            color: "var(--accent-emerald)",
                          }}
                        >
                          {item.tag}
                        </span>
                        <h4 className="mt-2.5 sm:mt-3 text-lg sm:text-2xl font-bold leading-snug text-[var(--text-primary)]">
                          {item.title}
                        </h4>
                      </div>

                      <ChevronDown
                        className="h-5 w-5 shrink-0 mt-1 text-[var(--text-muted)] transition-transform duration-200"
                        style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
                      />
                    </div>

                    <div
                      className="grid transition-[grid-template-rows] duration-200 ease-out"
                      style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
                    >
                      <div className="overflow-hidden">
                        <p className="pt-3 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Crisp hairline strip linking to ALGORITHMS.md */}
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b px-4 py-4 sm:px-6"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-center gap-2.5 text-sm sm:text-base text-[var(--text-secondary)]">
              <BookOpen className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />
              <span>{p.whitepaperLead}</span>
            </div>

            <a
              href={WHITEPAPER_URL}
              target="_blank"
              rel="noreferrer"
              className="keycap-btn inline-flex items-center justify-center gap-1.5 self-start sm:self-auto shrink-0 rounded-[2px] border px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
              }}
            >
              <span>{p.whitepaperCta}</span>
              <ExternalLink className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
