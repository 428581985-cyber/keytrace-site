import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { useI18n } from "../i18n";

export function FaqSection() {
  const { copy } = useI18n();
  const f = copy.faq;
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  return (
    <section id="faq" className="py-12 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <h2 className="text-2xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.16]">
          {f.title}
        </h2>

        <div
          className="mt-7 sm:mt-10 border-y divide-y"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          {f.items.map((item, idx) => {
            const expanded = expandedIdx === idx;
            return (
              <div key={item.question} style={{ borderColor: "var(--border-subtle)" }}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedIdx((prev) => (prev === idx ? null : idx))}
                  className="w-full flex items-center justify-between gap-4 px-4 sm:px-6 py-4 sm:py-5 text-left transition-colors hover:bg-[var(--bg-elevated)]"
                >
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                    <span className="font-mono text-xs sm:text-sm text-[var(--text-muted)] tabular-nums mt-0.5 sm:mt-0 shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="text-base sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
                      {item.question}
                    </span>
                  </div>

                  <ChevronDown
                    className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[var(--text-muted)] transition-transform duration-200"
                    style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
                  />
                </button>

                <div
                  className="grid transition-[grid-template-rows] duration-200 ease-out"
                  style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <p className="px-4 sm:px-6 pb-5 sm:pl-14 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] max-w-4xl">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
