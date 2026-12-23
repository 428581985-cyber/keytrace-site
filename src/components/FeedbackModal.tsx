import { CheckCircle2, ExternalLink, Loader2, Send, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useI18n } from "../i18n";
import type { FeedbackArea, FeedbackCategory } from "../i18n/zh";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

interface FeedbackResult {
  issueUrl: string | null;
  issueNumber: number | null;
  contactProvided: boolean;
  contactSaved: boolean;
}

/** Coarse OS label parsed from a user agent string (no version / no PII). */
function detectOs(ua: string): string {
  if (/Windows NT/i.test(ua)) return "Windows";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Android/i.test(ua)) return "Android";
  if (/CrOS/i.test(ua)) return "ChromeOS";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macOS";
  if (/Linux|X11/i.test(ua)) return "Linux";
  return "Unknown OS";
}

/** Coarse browser label parsed from a user agent string (order matters). */
function detectBrowser(ua: string): string {
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\/|Opera/i.test(ua)) return "Opera";
  if (/Firefox\//i.test(ua)) return "Firefox";
  if (/Chrome\/|Chromium\//i.test(ua)) return "Chrome";
  if (/Safari\//i.test(ua)) return "Safari";
  return "Unknown Browser";
}

/** Compact, non-PII environment fingerprint attached to every submission. */
function buildEnvInfo() {
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  return {
    source: "keytrace.me",
    pagePath: window.location.pathname + window.location.hash,
    platform: `${detectOs(ua)} / ${detectBrowser(ua)}`,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
  };
}

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const { copy, locale } = useI18n();
  const fm = copy.feedbackModal;

  const [category, setCategory] = useState<FeedbackCategory>("bug");
  const [area, setArea] = useState<FeedbackArea>("website");
  const [body, setBody] = useState("");
  const [contact, setContact] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<FeedbackResult | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const resetAndClose = () => {
    setResult(null);
    setErrorMsg(null);
    onClose();
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (body.trim().length < 4) {
      setErrorMsg(fm.errors.invalid_body);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          area,
          body: body.trim(),
          contact: contact.trim(),
          website,
          locale,
          envInfo: buildEnvInfo(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        issueUrl?: string | null;
        issueNumber?: number | null;
        contactProvided?: boolean;
        contactSaved?: boolean;
      };

      if (!res.ok || !data.ok) {
        if (data.error === "rate_limited") {
          setErrorMsg(fm.errors.rate_limited);
        } else if (data.error === "server_not_configured" || res.status === 404) {
          setErrorMsg(fm.errors.server_not_configured);
        } else if (data.error === "invalid_body") {
          setErrorMsg(fm.errors.invalid_body);
        } else {
          setErrorMsg(fm.errors.generic);
        }
        return;
      }

      setResult({
        issueUrl: data.issueUrl ?? null,
        issueNumber: data.issueNumber ?? null,
        contactProvided: Boolean(data.contactProvided),
        contactSaved: Boolean(data.contactSaved),
      });
      setBody("");
      setContact("");
    } catch {
      setErrorMsg(fm.errors.generic);
    } finally {
      setSubmitting(false);
    }
  }

  const pillClass = (_active?: boolean) =>
    "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-[2px] border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-strong)",
          boxShadow: "var(--shadow-stage)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2
              id="feedback-modal-title"
              className="text-lg font-semibold text-[var(--text-primary)]"
            >
              {fm.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {fm.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-[2px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {result ? (
          <div
            className="rounded-[2px] border p-5 text-center"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--accent-emerald-border)",
            }}
          >
            <CheckCircle2 className="mx-auto h-9 w-9 text-[var(--accent-emerald)]" />
            <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              {fm.successTitle}
            </h3>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{fm.successDesc}</p>

            {result.issueNumber !== null && (
              <p className="mt-2 text-xs font-medium text-[var(--text-primary)]">
                Issue <span className="font-mono">#{result.issueNumber}</span>
              </p>
            )}

            {result.contactProvided && result.contactSaved && (
              <p
                className="mx-auto mt-3 max-w-sm rounded-[2px] border px-3 py-2 text-[11px] leading-relaxed"
                style={{
                  backgroundColor: "var(--accent-emerald-soft)",
                  borderColor: "var(--accent-emerald-border)",
                  color: "var(--text-secondary)",
                }}
              >
                {fm.successContactSaved}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {result.issueUrl && (
                <a
                  href={result.issueUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cta-primary inline-flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-xs font-semibold"
                >
                  <span>
                    {fm.viewIssue}
                    {result.issueNumber !== null ? ` #${result.issueNumber}` : ""}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={resetAndClose}
                className="keycap-btn rounded-[2px] border px-4 py-2 text-xs font-medium text-[var(--text-primary)]"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                }}
              >
                {fm.close}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Honeypot hidden field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="fb-website">Website</label>
              <input
                id="fb-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {/* Feedback category pill selector */}
            <div>
              <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {fm.categoryLabel}
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={fm.categoryLabel}>
                {fm.categoryOptions.map((opt) => {
                  const active = category === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(opt.value)}
                      className={pillClass(active)}
                      style={
                        active
                          ? {
                              backgroundColor: "var(--accent-emerald-soft)",
                              borderColor: "var(--accent-emerald-border)",
                              color: "var(--accent-emerald)",
                            }
                          : {
                              backgroundColor: "var(--bg-base)",
                              borderColor: "var(--border-subtle)",
                              color: "var(--text-secondary)",
                            }
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Affected area pill selector */}
            <div>
              <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {fm.areaLabel}
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={fm.areaLabel}>
                {fm.areaOptions.map((opt) => {
                  const active = area === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setArea(opt.value)}
                      className={pillClass(active)}
                      style={
                        active
                          ? {
                              backgroundColor: "var(--accent-emerald-soft)",
                              borderColor: "var(--accent-emerald-border)",
                              color: "var(--accent-emerald)",
                            }
                          : {
                              backgroundColor: "var(--bg-base)",
                              borderColor: "var(--border-subtle)",
                              color: "var(--text-secondary)",
                            }
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="fb-body"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
              >
                {fm.bodyLabel}
              </label>
              <textarea
                id="fb-body"
                required
                rows={4}
                maxLength={3000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={fm.bodyPlaceholder}
                aria-describedby="fb-body-privacy"
                className="w-full rounded-[2px] border px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-emerald)] resize-y"
                style={{
                  backgroundColor: "var(--bg-base)",
                  borderColor: "var(--border-strong)",
                }}
              />
              <p
                id="fb-body-privacy"
                className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-muted)]"
              >
                {fm.bodyPrivacyNotice}
              </p>
            </div>

            <div>
              <label
                htmlFor="fb-contact"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
              >
                {fm.contactLabel}
              </label>
              <input
                id="fb-contact"
                type="text"
                maxLength={120}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={fm.contactPlaceholder}
                aria-describedby="fb-contact-privacy"
                className="w-full rounded-[2px] border px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-emerald)]"
                style={{
                  backgroundColor: "var(--bg-base)",
                  borderColor: "var(--border-subtle)",
                }}
              />
              <p
                id="fb-contact-privacy"
                className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-muted)]"
              >
                {fm.contactPrivacyHint}
              </p>
            </div>

            {errorMsg && (
              <div
                className="rounded-[2px] border px-3 py-2 text-xs leading-relaxed"
                style={{
                  backgroundColor: "var(--accent-coral-soft)",
                  borderColor: "var(--accent-coral-border)",
                  color: "var(--accent-coral)",
                }}
              >
                {errorMsg}
              </div>
            )}

            <p className="pt-0.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {fm.envNote}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <a
                href="https://github.com/428581985-cyber/keytrace-web/issues/new"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <span>{fm.fallbackGithub}</span>
                <ExternalLink className="h-3 w-3" />
              </a>

              <button
                type="submit"
                disabled={submitting}
                className="cta-primary inline-flex items-center gap-2 rounded-[2px] px-4 py-2 text-xs font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{fm.submitting}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>{fm.submit}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
