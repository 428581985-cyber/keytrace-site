import { Check, Copy, Download, ExternalLink, Terminal } from "lucide-react";
import { useState } from "react";
import { useLatestRelease } from "../hooks/useLatestRelease";
import { useI18n } from "../i18n";
import { trackSiteEvent } from "../utils/telemetry";

const SUITE_INSTALL_CMD =
  "irm https://raw.githubusercontent.com/428581985-cyber/keytrace-web/main/scripts/install-suite.ps1 | iex";
const DOCKER_CMD = "docker compose up -d";

export function DownloadSection() {
  const { copy } = useI18n();
  const d = copy.download;
  const { release } = useLatestRelease();
  const [copiedKey, setCopiedKey] = useState<"suite" | "docker" | null>(null);

  const handleCopy = async (key: "suite" | "docker", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  return (
    <section
      id="download"
      className="border-b py-12 sm:py-24"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.16]">
            {d.title}
          </h2>
          <p className="mt-3 sm:mt-4 text-base sm:text-xl leading-relaxed text-[var(--text-secondary)]">
            {d.subtitle}
          </p>
        </div>

        {/* Sharp 3-column architectural comparison */}
        <div
          className="mt-7 sm:mt-10 grid grid-cols-1 lg:grid-cols-3 border-y divide-y lg:divide-y-0 lg:divide-x"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          {/* Column 1: Online Web App (All-Platform) */}
          <div
            className="min-w-0 flex flex-col justify-between p-5 sm:p-7"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="border px-2.5 py-0.5 text-xs font-semibold rounded-[2px]"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                >
                  {d.online.badge}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {d.online.platforms}
                </span>
              </div>

              <h3 className="mt-4 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {d.online.title}
              </h3>

              <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {d.online.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 shrink-0 mt-1 text-[var(--accent-emerald)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t" style={{ borderColor: "var(--border-subtle)" }}>
              <a
                href="https://app.keytrace.me/"
                target="_blank"
                rel="noopener"
                onClick={() => trackSiteEvent("cta_practice")}
                className="cta-primary w-full inline-flex items-center justify-center gap-2 rounded-[2px] px-4 py-3 text-sm sm:text-base font-semibold"
              >
                <span>{d.online.cta}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Windows All-in-One Suite (Recommended closed loop) */}
          <div
            className="min-w-0 flex flex-col justify-between p-5 sm:p-7"
            style={{
              borderColor: "var(--border-subtle)",
              boxShadow: "inset 0 2px 0 var(--accent-emerald)",
            }}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="border px-2.5 py-0.5 text-xs font-semibold rounded-[2px]"
                  style={{
                    backgroundColor: "var(--accent-emerald-soft)",
                    borderColor: "var(--accent-emerald-border)",
                    color: "var(--accent-emerald)",
                  }}
                >
                  {d.windows.badge}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {d.windows.platforms}
                </span>
              </div>

              <h3 className="mt-4 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {d.windows.title}
              </h3>

              <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {d.windows.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 shrink-0 mt-1 text-[var(--accent-emerald)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t space-y-3" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="text-xs font-medium text-[var(--text-muted)]">
                {d.windows.cmdLabel}
              </div>
              <div
                className="flex items-center justify-between gap-2 border px-3 py-2 min-w-0"
                style={{
                  backgroundColor: "var(--bg-base)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1 overflow-x-auto showcase-scroll py-0.5">
                  <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--accent-emerald)]" />
                  <code className="whitespace-nowrap font-mono text-xs text-[var(--text-primary)]">
                    {SUITE_INSTALL_CMD}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    trackSiteEvent("cta_download");
                    void handleCopy("suite", SUITE_INSTALL_CMD);
                  }}
                  className="keycap-btn shrink-0 inline-flex items-center gap-1 rounded-[2px] border px-2 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                >
                  {copiedKey === "suite" ? (
                    <Check className="h-3 w-3 text-[var(--accent-emerald)]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copiedKey === "suite" ? d.copiedCmd : d.copyCmd}</span>
                </button>
              </div>

              <div className="flex items-stretch gap-2 min-w-0">
                <a
                  href={release.exeDownloadUrl ?? release.zipDownloadUrl ?? release.releaseUrl}
                  target={release.exeDownloadUrl || release.zipDownloadUrl ? undefined : "_blank"}
                  rel={release.exeDownloadUrl || release.zipDownloadUrl ? undefined : "noreferrer"}
                  onClick={() => trackSiteEvent("cta_download")}
                  className="keycap-btn min-w-0 flex-1 inline-flex items-center justify-center gap-1.5 rounded-[2px] border px-3 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  <Download className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />
                  <span className="truncate">
                    {release.exeDownloadUrl && release.tagName !== "latest"
                      ? `${d.downloadExe} (${release.tagName})`
                      : release.exeDownloadUrl
                        ? d.downloadExe
                        : release.zipDownloadUrl && release.tagName !== "latest"
                          ? `${d.downloadZip} (${release.tagName})`
                          : d.downloadExe}
                  </span>
                </a>
                {release.exeDownloadUrl && release.zipDownloadUrl ? (
                  <a
                    href={release.zipDownloadUrl}
                    onClick={() => trackSiteEvent("cta_download")}
                    className="keycap-btn shrink-0 inline-flex items-center justify-center gap-1 rounded-[2px] border px-2.5 py-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
                    style={{
                      backgroundColor: "var(--bg-base)",
                      borderColor: "var(--border-subtle)",
                    }}
                    title={d.downloadZip}
                  >
                    <span>.zip</span>
                  </a>
                ) : null}
                <a
                  href={release.releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="keycap-btn shrink-0 inline-flex items-center justify-center gap-1 rounded-[2px] border px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  style={{
                    backgroundColor: "var(--bg-base)",
                    borderColor: "var(--border-subtle)",
                  }}
                  title={d.openReleases}
                  aria-label={d.openReleases}
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Column 3: Self-Hosted Docker (Offline on Any OS) */}
          <div
            className="min-w-0 flex flex-col justify-between p-5 sm:p-7"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="border px-2.5 py-0.5 text-xs font-semibold rounded-[2px]"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                >
                  {d.docker.badge}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {d.docker.platforms}
                </span>
              </div>

              <h3 className="mt-4 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {d.docker.title}
              </h3>

              <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {d.docker.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 shrink-0 mt-1 text-[var(--accent-emerald)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t space-y-3" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="text-xs font-medium text-[var(--text-muted)]">
                {d.docker.cmdLabel}
              </div>
              <div
                className="flex items-center justify-between gap-2 border px-3 py-2 min-w-0"
                style={{
                  backgroundColor: "var(--bg-base)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1 overflow-x-auto showcase-scroll py-0.5">
                  <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--accent-emerald)]" />
                  <code className="whitespace-nowrap font-mono text-xs text-[var(--text-primary)]">
                    {DOCKER_CMD}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy("docker", DOCKER_CMD)}
                  className="keycap-btn shrink-0 inline-flex items-center gap-1 rounded-[2px] border px-2 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                >
                  {copiedKey === "docker" ? (
                    <Check className="h-3 w-3 text-[var(--accent-emerald)]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copiedKey === "docker" ? d.copiedCmd : d.copyCmd}</span>
                </button>
              </div>

              <a
                href="https://github.com/428581985-cyber/keytrace-web#option-b-standalone-web-trainer-zero-desktop-collector--any-os"
                target="_blank"
                rel="noreferrer"
                className="keycap-btn w-full inline-flex items-center justify-center gap-2 rounded-[2px] border px-4 py-2.5 text-sm sm:text-base font-medium text-[var(--text-primary)]"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <span>{d.docker.guideCta}</span>
                <ExternalLink className="h-4 w-4 text-[var(--accent-emerald)]" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
