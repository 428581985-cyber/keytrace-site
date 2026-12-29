import { ExternalLink, MessageSquarePlus, Star } from "lucide-react";
import {
  formatStarCount,
  STAR_DISPLAY_THRESHOLD,
  useRepoStars,
} from "../hooks/useRepoStars";
import { useI18n } from "../i18n";

const ISSUES_URL = "https://github.com/428581985-cyber/keytrace-web/issues";

export function Footer() {
  const { copy } = useI18n();
  const stars = useRepoStars();
  const showStarCount = stars !== null && stars >= STAR_DISPLAY_THRESHOLD;

  return (
    <footer
      className="border-t py-12"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <img src="/keytrace.svg" alt="KeyTrace" className="h-6 w-6 rounded-[2px]" />
              <span className="font-semibold text-base text-[var(--text-primary)]">KeyTrace</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">{copy.footer.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-[var(--text-secondary)]">
            <a
              href="https://github.com/428581985-cyber/keytrace"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
            >
              <span>keytrace</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/428581985-cyber/keytrace-web"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
            >
              <span>keytrace-web</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/428581985-cyber/keytrace-web/blob/main/docs/ALGORITHMS.md"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
            >
              <span>{copy.footer.whitepaper}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/428581985-cyber/keytrace-web/releases"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
            >
              <span>{copy.footer.releases}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/428581985-cyber/keytrace-web"
              target="_blank"
              rel="noreferrer"
              className="keycap-btn group inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-sm font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
              }}
              title={copy.nav.starTitle}
            >
              <Star className="h-3.5 w-3.5 text-amber-400 transition-colors group-hover:fill-amber-400" />
              <span>{copy.footer.star}</span>
              {showStarCount && (
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {formatStarCount(stars)}
                </span>
              )}
            </a>
            <a
              href={ISSUES_URL}
              target="_blank"
              rel="noreferrer"
              className="keycap-btn inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-sm font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
              }}
            >
              <MessageSquarePlus className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              <span>{copy.footer.feedback}</span>
              <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" />
            </a>
          </div>
        </div>

        <div
          className="mt-8 border-t pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[var(--text-muted)]"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <span>{copy.footer.copyright}</span>
          <nav
            aria-label="Topic guides"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-secondary)]"
          >
            <a href="/weak-keys/" className="hover:text-[var(--text-primary)]">
              日常错键分析
            </a>
            <a href="/chinese-typing/" className="hover:text-[var(--text-primary)]">
              中文打字练习
            </a>
            <a href="/shuangpin/" className="hover:text-[var(--text-primary)]">
              双拼练习与键位图
            </a>
            <a href="/shuangpin/xiaohe/" className="hover:text-[var(--text-primary)]">
              小鹤双拼
            </a>
            <a href="/shuangpin/ziranma/" className="hover:text-[var(--text-primary)]">
              自然码双拼
            </a>
            <a href="/shuangpin/shoudao/" className="hover:text-[var(--text-primary)]">
              首道双拼
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
