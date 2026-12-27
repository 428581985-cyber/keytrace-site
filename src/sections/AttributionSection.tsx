import { ArrowDown, ArrowRight } from "lucide-react";
import { useI18n } from "../i18n";

function HighlightedWord({ word, targetChar }: { word: string; targetChar: string }) {
  const lower = targetChar.toLowerCase();
  return (
    <span className="font-mono text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
      {word.split("").map((ch, i) =>
        ch.toLowerCase() === lower ? (
          <span
            key={i}
            className="px-0.5 rounded-[2px]"
            style={{
              backgroundColor: "var(--accent-emerald-soft)",
              color: "var(--accent-emerald)",
            }}
          >
            {ch}
          </span>
        ) : (
          <span key={i}>{ch}</span>
        ),
      )}
    </span>
  );
}

const SAMPLE_KEYS = ["J", "K", "L", ";"] as const;

export function AttributionSection() {
  const { copy } = useI18n();
  const a = copy.attribution;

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

        {/* Visual 3-stage flow diagram: Left (Weak Key) -> Center (Algorithm Arrow) -> Right (Targeted Drill) */}
        <div
          className="mt-8 sm:mt-12 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-stretch border-y divide-y lg:divide-y-0 lg:divide-x"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          {/* Left: Observed weak key in daily typing / web practice */}
          <div
            className="flex flex-col justify-between p-6 sm:p-8"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                01 · {a.diagram.leftTag}
              </span>
              <span
                className="border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums rounded-[2px]"
                style={{
                  backgroundColor: "var(--accent-coral-soft)",
                  borderColor: "var(--accent-coral-border)",
                  color: "var(--accent-coral)",
                }}
              >
                {a.diagram.leftMetric}
              </span>
            </div>

            {/* Tactile mini keycap cluster highlighting weak key L */}
            <div className="my-7 sm:my-9 flex items-center justify-center gap-2.5 sm:gap-3.5">
              {SAMPLE_KEYS.map((keyLabel) => {
                const isWeak = keyLabel === a.diagram.targetKey;
                return (
                  <div
                    key={keyLabel}
                    className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-[2px] border font-mono text-xl sm:text-2xl font-bold"
                    style={{
                      backgroundColor: isWeak ? "var(--accent-coral-soft)" : "var(--bg-base)",
                      borderColor: isWeak ? "var(--accent-coral)" : "var(--border-strong)",
                      color: isWeak ? "var(--accent-coral)" : "var(--text-muted)",
                      boxShadow: isWeak
                        ? "0 3px 0 var(--accent-coral)"
                        : "var(--shadow-keycap)",
                    }}
                  >
                    {keyLabel}
                  </div>
                );
              })}
            </div>

            <div className="text-center">
              <div className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                {a.diagram.leftTitle}
              </div>
              <div className="mt-1 text-sm sm:text-base text-[var(--text-secondary)]">
                {a.diagram.leftCaption}
              </div>
            </div>
          </div>

          {/* Center: Algorithm arrow connector */}
          <div
            className="flex flex-row lg:flex-col items-center justify-center gap-3 px-6 py-5 lg:px-7 lg:py-8"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="text-xs font-semibold tracking-wider text-[var(--text-muted)]">
              {a.diagram.algoLabel}
            </div>
            <div
              className="inline-flex items-center justify-center h-11 w-11 rounded-[2px] border"
              style={{
                backgroundColor: "var(--accent-emerald-soft)",
                borderColor: "var(--accent-emerald-border)",
                color: "var(--accent-emerald)",
              }}
              aria-hidden="true"
            >
              <ArrowRight className="hidden lg:block h-5 w-5" />
              <ArrowDown className="lg:hidden h-5 w-5" />
            </div>
            <div className="text-center">
              <div className="font-mono text-sm sm:text-base font-bold tabular-nums text-[var(--accent-emerald)]">
                {a.diagram.algoBoost}
              </div>
              <div className="text-xs text-[var(--text-muted)]">{a.diagram.algoSampleNote}</div>
            </div>
          </div>

          {/* Right: Targeted drill words generated for next round */}
          <div
            className="flex flex-col justify-between p-6 sm:p-8"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
                02 · {a.diagram.rightTag}
              </span>
              <span
                className="border px-2 py-0.5 font-mono text-xs font-semibold rounded-[2px]"
                style={{
                  backgroundColor: "var(--accent-emerald-soft)",
                  borderColor: "var(--accent-emerald-border)",
                  color: "var(--accent-emerald)",
                }}
              >
                {a.diagram.rightBadge}
              </span>
            </div>

            {/* Clean trainer-style prompt words with target key highlighted */}
            <div
              className="my-7 sm:my-9 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 border px-4 py-5"
              style={{
                backgroundColor: "var(--bg-base)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {a.diagram.drillWords.map((word) => (
                <div
                  key={word}
                  className="border px-3 py-1.5 rounded-[2px]"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  <HighlightedWord word={word} targetChar={a.diagram.targetKey} />
                </div>
              ))}
            </div>

            <div className="text-center">
              <div className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                {a.diagram.rightTitle}
              </div>
              <div className="mt-1 text-sm sm:text-base text-[var(--text-secondary)]">
                {a.diagram.rightCaption}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
