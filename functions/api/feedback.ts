interface Env {
  GITHUB_TOKEN?: string;
  FEEDBACK_REPO?: string;
  PRIVATE_FEEDBACK_REPO?: string;
}

interface FeedbackEnvInfo {
  source?: string;
  pagePath?: string;
  appVersion?: string;
  desktopStatus?: string;
  mode?: string;
  platform?: string;
  viewport?: string;
}

interface FeedbackPayload {
  category?: string;
  area?: string;
  areas?: string[];
  title?: string;
  body?: string;
  contact?: string;
  envInfo?: FeedbackEnvInfo;
  imeOrMode?: string;
  website?: string; // honeypot field
  locale?: string;
}

const VALID_CATEGORIES = new Set(["bug", "feature", "ux", "ime", "other"]);
const CATEGORY_META: Record<string, { label: string; prefix: string; name: string }> = {
  bug: { label: "bug", prefix: "[Bug]", name: "Bug 报告" },
  feature: { label: "enhancement", prefix: "[Feature]", name: "功能建议" },
  ux: { label: "ux", prefix: "[UX]", name: "体验与界面" },
  ime: { label: "ime-support", prefix: "[IME]", name: "输入法 / 双拼" },
  other: { label: "feedback", prefix: "[Feedback]", name: "其他反馈" },
};

const VALID_AREAS = new Set([
  "zh-ime",
  "en",
  "numbers",
  "code",
  "markdown",
  "desktop-monitor",
  "profile",
  "settings-backup",
  "appearance",
  "other",
  // Legacy area keys kept for backwards compatibility
  "practice",
  "website",
]);
const AREA_META: Record<string, { tag: string; name: string }> = {
  "zh-ime": { tag: "[中文/双拼]", name: "中文与双拼" },
  en: { tag: "[英文练习]", name: "英文练习" },
  numbers: { tag: "[数字练习]", name: "数字练习" },
  code: { tag: "[代码练习]", name: "代码练习" },
  markdown: { tag: "[Markdown]", name: "Markdown 练习" },
  "desktop-monitor": { tag: "[桌面监控]", name: "桌面监控端" },
  profile: { tag: "[统计图表]", name: "统计与图表" },
  "settings-backup": { tag: "[设置/备份]", name: "设置与备份" },
  appearance: { tag: "[外观]", name: "外观" },
  other: { tag: "[其他]", name: "其他" },
  practice: { tag: "[练习页]", name: "网页练习" },
  website: { tag: "[官网]", name: "官网与下载" },
};

const ALLOWED_EXACT_ORIGINS = new Set([
  "https://keytrace.me",
  "https://www.keytrace.me",
  "https://app.keytrace.me",
]);

function resolveAllowedOrigin(request: Request): string | null {
  const origin = request.headers.get("Origin");
  if (!origin) return null;
  if (ALLOWED_EXACT_ORIGINS.has(origin)) return origin;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return origin;
  }
  return null;
}

function buildCorsHeaders(request: Request): Record<string, string> {
  const allowedOrigin = resolveAllowedOrigin(request);
  if (!allowedOrigin) return {};
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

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

  if (ipHits.size > 500) {
    const oldestKey = ipHits.keys().next().value;
    if (oldestKey) ipHits.delete(oldestKey);
  }
  return false;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, maxLen);
}

function cleanSingleLine(value: unknown, maxLen: number): string {
  return cleanText(value, maxLen).replace(/[\r\n]+/g, " ").trim();
}

function jsonResponse(request: Request, data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...buildCorsHeaders(request),
    },
  });
}

async function createGitHubIssue(
  repo: string,
  token: string,
  payload: { title: string; body: string; labels?: string[] },
): Promise<{ ok: boolean; status: number; html_url?: string; number?: number }> {
  const res = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "keytrace-site-feedback",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    return { ok: false, status: res.status };
  }
  const data = (await res.json()) as { html_url?: string; number?: number };
  return { ok: true, status: res.status, html_url: data.html_url, number: data.number };
}

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(request),
  });
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  let payload: FeedbackPayload;
  try {
    payload = (await request.json()) as FeedbackPayload;
  } catch {
    return jsonResponse(request, { ok: false, error: "invalid_json" }, 400);
  }

  // Honeypot check: silently pretend success to avoid tipping off bots
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return jsonResponse(request, { ok: true, accepted: true }, 200);
  }

  const clientIp =
    request.headers.get("CF-Connecting-IP") ??
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "unknown";

  if (isRateLimited(clientIp, Date.now())) {
    return jsonResponse(request, { ok: false, error: "rate_limited" }, 429);
  }

  const category =
    typeof payload.category === "string" && VALID_CATEGORIES.has(payload.category)
      ? payload.category
      : "other";
  const rawAreas: string[] = [];
  if (Array.isArray(payload.areas)) {
    for (const item of payload.areas) {
      if (typeof item === "string" && VALID_AREAS.has(item) && !rawAreas.includes(item)) {
        rawAreas.push(item);
      }
    }
  }
  if (
    rawAreas.length === 0 &&
    typeof payload.area === "string" &&
    VALID_AREAS.has(payload.area)
  ) {
    rawAreas.push(payload.area);
  }
  const area = rawAreas[0] ?? null;
  const rawTitle = cleanSingleLine(payload.title, 120);
  const body = cleanText(payload.body, 3000);
  const contact = cleanSingleLine(payload.contact, 120);
  const imeOrMode = cleanSingleLine(payload.imeOrMode, 120);
  const locale = payload.locale === "en" ? "en" : "zh";

  if (body.length < 4 || body.length > 3000) {
    return jsonResponse(request, { ok: false, error: "invalid_body" }, 400);
  }

  const token = env.GITHUB_TOKEN?.trim();
  if (!token) {
    return jsonResponse(request, { ok: false, error: "server_not_configured" }, 503);
  }

  const publicRepo = env.FEEDBACK_REPO?.trim() || "428581985-cyber/keytrace-web";
  const privateRepo =
    env.PRIVATE_FEEDBACK_REPO?.trim() || "428581985-cyber/keytrace-feedback-private";

  const firstLine =
    body
      .split("\n")
      .map((line) => line.trim())
      .find(Boolean) ?? body;
  const derivedTitle =
    rawTitle.length >= 3
      ? rawTitle
      : firstLine.length > 48
        ? `${firstLine.slice(0, 48)}…`
        : firstLine;

  const categoryMeta = CATEGORY_META[category] ?? CATEGORY_META.other;
  const areaMetas = rawAreas
    .map((key) => ({ key, meta: AREA_META[key] }))
    .filter((entry): entry is { key: string; meta: { tag: string; name: string } } => Boolean(entry.meta));
  const areaTags = areaMetas
    .slice(0, 3)
    .map((entry) => entry.meta.tag)
    .join("");
  const issueTitle = `${categoryMeta.prefix}${areaTags} ${derivedTitle}`;
  const labels = ["user-feedback", categoryMeta.label];

  const envInfo = payload.envInfo && typeof payload.envInfo === "object" ? payload.envInfo : {};
  const source = cleanSingleLine(envInfo.source, 64) || "keytrace.me";
  const pagePath = cleanSingleLine(envInfo.pagePath, 120);
  const appVersion = cleanSingleLine(envInfo.appVersion, 32);
  const desktopStatus = cleanSingleLine(envInfo.desktopStatus, 64);
  const mode = cleanSingleLine(envInfo.mode, 120) || imeOrMode;
  const platform = cleanSingleLine(envInfo.platform, 120);
  const viewport = cleanSingleLine(envInfo.viewport, 32);

  // Public issue body: NEVER include the user's raw contact info!
  const areaLine =
    areaMetas.length > 0
      ? `- Areas: ${areaMetas.map((entry) => `\`${entry.key}\` (${entry.meta.name})`).join(", ")}`
      : null;
  const publicLines = [
    body,
    "",
    "---",
    `**Submitted via ${source} (guest feedback)**`,
    `- Category: \`${category}\` (${categoryMeta.name})`,
    areaLine,
    `- Locale: \`${locale}\``,
    pagePath ? `- Page: \`${pagePath}\`` : null,
    appVersion ? `- App Version: \`${appVersion}\`` : null,
    desktopStatus ? `- Desktop Monitor: \`${desktopStatus}\`` : null,
    mode ? `- Input / Mode: ${mode}` : null,
    platform ? `- Platform: ${platform}` : null,
    viewport ? `- Viewport: \`${viewport}\`` : null,
    contact ? "- Contact: _Provided privately (stored in maintainer-only repo)_" : null,
  ].filter(Boolean);

  try {
    const publicRes = await createGitHubIssue(publicRepo, token, {
      title: issueTitle,
      body: publicLines.join("\n"),
      labels,
    });

    if (!publicRes.ok) {
      return jsonResponse(
        request,
        { ok: false, error: "github_api_error", status: publicRes.status },
        502,
      );
    }

    let contactSaved = false;
    if (contact.length > 0 && privateRepo) {
      const refNum = publicRes.number ? `#${publicRes.number}` : "(unknown)";
      const excerpt = body.length > 300 ? `${body.slice(0, 300)}…` : body;
      const privateLines = [
        `**Private Contact for Public Issue ${refNum}**`,
        "",
        `- **Contact**: ${contact}`,
        publicRes.html_url ? `- **Public Issue**: ${publicRes.html_url}` : null,
        `- **Category**: \`${category}\` (${categoryMeta.name})`,
        areaMetas.length > 0
          ? `- **Areas**: ${areaMetas.map((entry) => `\`${entry.key}\` (${entry.meta.name})`).join(", ")}`
          : null,
        `- **Source**: \`${source}\` (\`${locale}\`)`,
        "",
        "### Problem Excerpt",
        excerpt,
      ].filter(Boolean);

      try {
        const privRes = await createGitHubIssue(privateRepo, token, {
          title: `[Contact] ${refNum} ${derivedTitle}`.slice(0, 200),
          body: privateLines.join("\n"),
        });
        contactSaved = privRes.ok;
      } catch {
        contactSaved = false;
      }
    }

    return jsonResponse(request, {
      ok: true,
      issueUrl: publicRes.html_url ?? null,
      issueNumber: publicRes.number ?? null,
      contactProvided: contact.length > 0,
      contactSaved,
    });
  } catch {
    return jsonResponse(request, { ok: false, error: "upstream_unreachable" }, 502);
  }
};
