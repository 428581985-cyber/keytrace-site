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
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  return (
    <section
      id="attribution"
      className="border-b py-12 sm:py-24"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.16]">
            {a.title}
          </h2>
          <p className="mt-3 sm:mt-4 text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {a.subtitle}
          </p>
        </div>

        {/* 4 Click/Tap-Expandable Architectural Rows (zero hover dependency) */}
        <div className="mt-7 sm:mt-10">
          <div
            className="border-y divide-y"
            style={{ borderColor: "var(--border-strong)" }}
          >
            {a.rows.map((row, idx) => {
              const expanded = expandedIdx === idx;
              const tone = TONE_MAP[row.tone];
              return (
                <div
                  key={row.title}
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedIdx((prev) => (prev === idx ? null : idx))}
                    className="w-full flex items-center justify-between gap-3 py-4 sm:py-6 px-2 sm:px-4 text-left transition-colors hover:bg-[var(--bg-surface)]"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-5 min-w-0">
                      <span className="font-mono text-xs sm:text-sm text-[var(--text-muted)] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-lg sm:text-2xl font-semibold text-[var(--text-primary)]">
                        {row.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                      <span
                        className="border px-2.5 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm font-medium rounded-[2px]"
                        style={{
                          backgroundColor: tone.bg,
                          borderColor: tone.border,
                          color: tone.color,
                        }}
                      >
                        {row.verdict}
                      </span>
                      <ChevronDown
                        className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--text-muted)] transition-transform duration-200"
                        style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
                      />
                    </div>
                  </button>

                  <div
                    className="grid transition-[grid-template-rows] duration-200 ease-out"
                    style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-2 sm:px-4 pb-5 pl-2 sm:pl-14 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-4xl">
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
