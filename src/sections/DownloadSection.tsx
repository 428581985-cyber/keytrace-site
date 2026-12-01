import { Check, Copy, Download, ExternalLink, Terminal } from "lucide-react";
import { useState } from "react";
import { useLatestRelease } from "../hooks/useLatestRelease";
import { useI18n } from "../i18n";

const SUITE_INSTALL_CMD =
  "irm https://raw.githubusercontent.com/428581985-cyber/keytrace-web/main/scripts/install-suite.ps1 | iex";

export function DownloadSection() {
  const { copy } = useI18n();
  const d = copy.download;
  const { release } = useLatestRelease();
  const [copiedSuite, setCopiedSuite] = useState(false);

  const handleCopySuite = async () => {
    try {
      await navigator.clipboard.writeText(SUITE_INSTALL_CMD);
      setCopiedSuite(true);
      setTimeout(() => setCopiedSuite(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section id="download" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
          {d.title}
        </h2>

        {/* Full-width PowerShell command bar */}
        <div
          className="mt-8 min-w-0 border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5">
            <div className="flex items-center gap-3 min-w-0 flex-1 overflow-x-auto">
              <Terminal className="h-5 w-5 shrink-0 text-[var(--accent-emerald)]" />
              <code className="whitespace-nowrap font-mono text-sm sm:text-base text-[var(--text-primary)]">
                {SUITE_INSTALL_CMD}
              </code>
            </div>

            <button
              type="button"
              onClick={handleCopySuite}
              className="keycap-btn self-end sm:self-auto shrink-0 inline-flex items-center gap-2 rounded-[2px] border px-4 py-2 text-sm font-semibold"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
              }}
            >
              {copiedSuite ? (
                <Check className="h-4 w-4 text-[var(--accent-emerald)]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{copiedSuite ? d.copiedCmd : d.copyCmd}</span>
            </button>
          </div>
        </div>

        {/* Clean download links row */}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a
            href={release.zipDownloadUrl ?? release.releaseUrl}
            target={release.zipDownloadUrl ? undefined : "_blank"}
            rel={release.zipDownloadUrl ? undefined : "noreferrer"}
            className="cta-primary inline-flex items-center gap-2 rounded-[2px] px-6 py-3 text-base font-semibold"
          >
            <Download className="h-4 w-4" />
            <span>
              {release.zipDownloadUrl && release.tagName !== "latest"
                ? `${d.downloadZip} (${release.tagName})`
                : d.downloadZip}
            </span>
          </a>

          <a
            href="https://app.keytrace.me/"
            target="_blank"
            rel="noreferrer"
            className="keycap-btn inline-flex items-center gap-1.5 rounded-[2px] border px-5 py-3 text-base font-medium text-[var(--text-primary)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <span>{copy.nav.langSwitch === "EN" ? "免下载在线练习" : "Practice Online"}</span>
            <ExternalLink className="h-4 w-4 text-[var(--accent-emerald)]" />
          </a>

          <a
            href={release.releaseUrl}
            target="_blank"
            rel="noreferrer"
            className="keycap-btn inline-flex items-center gap-1.5 rounded-[2px] border px-5 py-3 text-base font-medium text-[var(--text-primary)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <span>{d.openReleases}</span>
            <ExternalLink className="h-4 w-4" />
          </a>

          <a
            href="https://github.com/428581985-cyber/keytrace-web"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-2 py-2 text-base font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <span>{d.sourceCode}</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
