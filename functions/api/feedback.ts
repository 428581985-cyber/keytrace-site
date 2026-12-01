interface Env {
  GITHUB_TOKEN?: string;
  FEEDBACK_REPO?: string;
}

interface FeedbackPayload {
  category?: string;
  title?: string;
  body?: string;
  contact?: string;
  imeOrMode?: string;
  website?: string; // honeypot field
  locale?: string;
}

const VALID_CATEGORIES = new Set(["bug", "feature", "ime", "other"]);
const CATEGORY_LABELS: Record<string, { label: string; prefix: string }> = {
  bug: { label: "bug", prefix: "[Bug]" },
  feature: { label: "enhancement", prefix: "[Feature]" },
  ime: { label: "ime-support", prefix: "[IME]" },
  other: { label: "feedback", prefix: "[Feedback]" },
};

// Lightweight per-isolate rate limit (best-effort across Cloudflare Workers isolates)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 3;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string, now: number): boolean {
  const existing = ipHits.get(ip) ?? [];
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);

  // Prevent unbounded memory growth
  if (ipHits.size > 500) {
    const oldestKey = ipHits.keys().next().value;
    if (oldestKey) ipHits.delete(oldestKey);
  }
  return false;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  let payload: FeedbackPayload;
  try {
    payload = (await request.json()) as FeedbackPayload;
  } catch {
    return jsonResponse({ ok: false, error: "invalid_json" }, 400);
  }

  // Honeypot check: silently pretend success to avoid tipping off bots
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return jsonResponse({ ok: true, accepted: true }, 200);
  }

  const clientIp =
    request.headers.get("CF-Connecting-IP") ??
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "unknown";

  if (isRateLimited(clientIp, Date.now())) {
    return jsonResponse({ ok: false, error: "rate_limited" }, 429);
  }

  const category =
    typeof payload.category === "string" && VALID_CATEGORIES.has(payload.category)
      ? payload.category
      : null;
  const rawTitle = typeof payload.title === "string" ? payload.title.trim() : "";
  const body = typeof payload.body === "string" ? payload.body.trim() : "";
  const contact = typeof payload.contact === "string" ? payload.contact.trim() : "";
  const imeOrMode =
    typeof payload.imeOrMode === "string" ? payload.imeOrMode.trim() : "";
  const locale = payload.locale === "en" ? "en" : "zh";

  if (body.length < 4 || body.length > 3000) {
    return jsonResponse({ ok: false, error: "invalid_body" }, 400);
  }

  const token = env.GITHUB_TOKEN?.trim();
  if (!token) {
    return jsonResponse({ ok: false, error: "server_not_configured" }, 503);
  }

  const repo = env.FEEDBACK_REPO?.trim() || "428581985-cyber/keytrace-web";
  const firstLine =
    body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean) ?? body;
  const derivedTitle =
    rawTitle.length >= 3
      ? rawTitle.slice(0, 120)
      : firstLine.length > 48
        ? `${firstLine.slice(0, 48)}…`
        : firstLine;
  const meta = category ? CATEGORY_LABELS[category] : null;
  const issueTitle = `${meta ? meta.prefix : "[Feedback]"} ${derivedTitle}`;
  const labels = meta ? ["user-feedback", meta.label] : ["user-feedback"];

  const issueLines = [
    body,
    "",
    "---",
    "**Submitted via keytrace.me (guest feedback)**",
    `- Locale: \`${locale}\``,
    category ? `- Category: \`${category}\`` : null,
    imeOrMode ? `- Input / Mode: ${imeOrMode.slice(0, 120)}` : null,
    contact ? `- Contact: ${contact.slice(0, 120)}` : null,
  ].filter(Boolean);

  try {
    const ghRes = await fetch(`https://api.github.com/repos/${repo}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "keytrace-site-feedback",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: issueTitle,
        body: issueLines.join("\n"),
        labels,
      }),
    });

    if (!ghRes.ok) {
      return jsonResponse(
        { ok: false, error: "github_api_error", status: ghRes.status },
        502,
      );
    }

    const created = (await ghRes.json()) as { html_url?: string; number?: number };
    return jsonResponse({
      ok: true,
      issueUrl: created.html_url ?? null,
      issueNumber: created.number ?? null,
    });
  } catch {
    return jsonResponse({ ok: false, error: "upstream_unreachable" }, 502);
  }
};
