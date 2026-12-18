import { BookOpen, ChevronDown, ExternalLink } from "lucide-react";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { useI18n } from "../i18n";

const WHITEPAPER_URL =
  "https://github.com/428581985-cyber/keytrace-web/blob/main/docs/ALGORITHMS.md";

export function PracticeAdvantageSection() {
  const { copy } = useI18n();
  const p = copy.practice;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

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

        <div className="mt-7 sm:mt-10">
          {/* Sharp 2-column architectural grid: desktop mouse hover auto-expand/collapse; mobile/touch keeps last tapped open */}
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
                        <h3 className="mt-2.5 sm:mt-3 text-lg sm:text-2xl font-bold leading-snug text-[var(--text-primary)]">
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
