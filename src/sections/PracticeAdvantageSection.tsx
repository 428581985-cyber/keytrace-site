import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { useI18n } from "../i18n";

export function PracticeAdvantageSection() {
  const { copy } = useI18n();
  const p = copy.practice;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  return (
    <section
      id="practice"
      className="border-b py-20 sm:py-28"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.14]">
            {p.title}
          </h2>
          <p className="mt-4 text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {p.subtitle}
          </p>
        </div>

        <div className="mt-10">
          <div className="mb-3 text-sm text-[var(--text-muted)]">{p.hoverHint}</div>

          {/* Sharp 2-column architectural grid: gray description expands smoothly on hover or click */}
          <div
            className="grid grid-cols-1 md:grid-cols-2 border-y divide-y"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            {p.items.map((item, idx) => {
              const expanded = hoveredIdx === idx || pinnedIdx === idx;
              return (
                <div
                  key={item.title}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                  className={idx % 2 === 1 ? "md:border-l" : ""}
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
                    className="w-full p-6 sm:p-8 text-left transition-colors hover:bg-[var(--bg-elevated)]"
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
                        <h3 className="mt-3 text-xl sm:text-2xl font-bold leading-snug text-[var(--text-primary)]">
                          {item.title}
                        </h3>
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
                        <p className="pt-3.5 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
