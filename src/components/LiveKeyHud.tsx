import { Keyboard, Minimize2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";

function formatKeyLabel(e: KeyboardEvent): string {
  if (e.key === " ") return "Space";
  if (e.key === "Backspace") return "⌫";
  if (e.key === "Enter") return "↵";
  if (e.key === "Tab") return "Tab";
  if (e.key === "Escape") return "Esc";
  if (e.key.length === 1) return e.key.toUpperCase();
  return e.key.slice(0, 6);
}

export function LiveKeyHud() {
  const { copy } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const [ikiMs, setIkiMs] = useState<number | null>(null);
  const [count, setCount] = useState(0);
  const [pulse, setPulse] = useState(false);
  const lastTsRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.repeat) return;

      const now = performance.now();
      const delta =
        lastTsRef.current !== null ? Math.round(now - lastTsRef.current) : null;
      lastTsRef.current = now;

      setExpanded(true);
      setLastKey(formatKeyLabel(e));
      setIkiMs(delta !== null && delta < 5000 ? delta : null);
      setCount((c) => c + 1);
      setPulse(true);

      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setPulse(false), 180);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="keycap-btn fixed right-4 bottom-4 z-30 hidden md:inline-flex items-center gap-2 rounded-[2px] border px-3.5 py-2 text-xs font-medium shadow-md"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-strong)",
          color: "var(--text-primary)",
        }}
      >
        <span className="h-2 w-2 bg-[var(--accent-emerald)]" />
        <Keyboard className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
        <span>{copy.hud.restore}</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="Live Keystroke Mini HUD"
      className="fixed right-4 bottom-4 z-30 hidden md:block w-[264px] rounded-[2px] border p-3 backdrop-blur-md transition-colors"
      style={{
        backgroundColor: "var(--bg-glass)",
        borderColor: pulse ? "var(--accent-emerald-border)" : "var(--border-strong)",
        boxShadow: "var(--shadow-stage)",
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <span
            className="h-2 w-2 transition-transform duration-150"
            style={{
              backgroundColor: "var(--accent-emerald)",
              transform: pulse ? "scale(1.35)" : "scale(1)",
            }}
          />
          <span>{copy.hud.title}</span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="rounded-[2px] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          title={copy.hud.minimize}
          aria-label={copy.hud.minimize}
        >
          <Minimize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {lastKey ? (
        <div
          className="flex items-center justify-between gap-2 rounded-[2px] border px-3 py-2"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2.5">
            <kbd
              data-pressed={pulse ? "true" : "false"}
              className="keycap-btn inline-flex min-w-8 h-8 items-center justify-center rounded-[2px] border px-2 font-mono text-xs font-semibold"
              style={{
                backgroundColor: pulse ? "var(--accent-emerald-soft)" : "var(--bg-elevated)",
                borderColor: pulse ? "var(--accent-emerald-border)" : "var(--border-strong)",
                color: pulse ? "var(--accent-emerald)" : "var(--text-primary)",
              }}
            >
              {lastKey}
            </kbd>
            <div className="leading-tight">
              <div className="text-[11px] text-[var(--text-muted)]">{copy.hud.iki}</div>
              <div className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {ikiMs !== null ? `${ikiMs} ms` : "—"}
              </div>
            </div>
          </div>
          <div className="text-right leading-tight">
            <div className="text-[11px] text-[var(--text-muted)]">{copy.hud.sessionKeys}</div>
            <div className="font-mono text-sm font-semibold tabular-nums text-[var(--accent-emerald)]">
              {count}
            </div>
          </div>
        </div>
      ) : (
        <div
          className="rounded-[2px] border border-dashed px-3 py-2.5 text-xs text-[var(--text-secondary)]"
          style={{ borderColor: "var(--border-strong)" }}
        >
          {copy.hud.idleHint}
        </div>
      )}
    </aside>
  );
}
