import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { useI18n } from "../i18n";

const TONE_MAP = {
  coral: {
    color: "var(--accent-coral)",
    bg: "var(--accent-coral-soft)",
    border: "var(--accent-coral-border)",
  },
  emerald: {
    color: "var(--accent-emerald)",
    bg: "var(--accent-emerald-soft)",
    border: "var(--accent-emerald-border)",
  },
  blue: {
    color: "var(--accent-blue)",
    bg: "var(--accent-blue-soft)",
    border: "var(--accent-blue-border)",
  },
  amber: {
    color: "var(--accent-amber)",
    bg: "var(--accent-amber-soft)",
    border: "var(--accent-amber-border)",
  },
} as const;

export function AttributionSection() {
  const { copy } = useI18n();
  const a = copy.attribution;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  return (
    <section
      id="attribution"
      className="border-b py-20 sm:py-28"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.14]">
            {a.title}
          </h2>
          <p className="mt-4 text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {a.subtitle}
          </p>
        </div>

        {/* 4 Hover/Click-Expandable Architectural Rows */}
        <div className="mt-10">
          <div className="mb-3 text-sm text-[var(--text-muted)]">{a.hoverHint}</div>
          <div
            className="border-y divide-y"
            style={{ borderColor: "var(--border-strong)" }}
          >
            {a.rows.map((row, idx) => {
              const expanded = hoveredIdx === idx || pinnedIdx === idx;
              const tone = TONE_MAP[row.tone];
              return (
                <div
                  key={row.title}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => {
                      if (pinnedIdx === idx) {
                        setPinnedIdx(null);
                        setHoveredIdx((prev) => (prev === idx ? null : prev));
                      } else {
                        setPinnedIdx(idx);
                      }
                    }}
                    className="w-full flex items-center justify-between gap-4 py-5 sm:py-6 px-2 sm:px-4 text-left transition-colors hover:bg-[var(--bg-surface)]"
                  >
                    <div className="flex flex-wrap items-center gap-3 sm:gap-5">
                      <span className="font-mono text-sm text-[var(--text-muted)] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                        {row.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className="border px-3 py-1 text-sm font-medium rounded-[2px]"
                        style={{
                          backgroundColor: tone.bg,
                          borderColor: tone.border,
                          color: tone.color,
                        }}
                      >
                        {row.verdict}
                      </span>
                      <ChevronDown
                        className="h-5 w-5 text-[var(--text-muted)] transition-transform duration-200"
                        style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
                      />
                    </div>
                  </button>

                  {/* Smooth hover/click reveal */}
                  <div
                    className="grid transition-[grid-template-rows] duration-200 ease-out"
                    style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-2 sm:px-4 pb-6 pl-9 sm:pl-14 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-4xl">
                        {row.detail}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
