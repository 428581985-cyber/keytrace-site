interface Env {
  DB?: D1Database;
}

interface TelemetryPayload {
  anon_id?: unknown;
  host?: unknown;
  event?: unknown;
  mode?: unknown;
  duration_sec?: unknown;
  ref?: unknown;
}

const ALLOWED_ORIGINS = new Set([
  "https://keytrace.me",
  "https://www.keytrace.me",
  "https://app.keytrace.me",
]);

const VALID_EVENTS = new Set([
  "site_visit",
  "cta_practice",
  "cta_download",
  "app_visit",
  "lesson_complete",
]);

const VALID_HOSTS = new Set(["keytrace.me", "app.keytrace.me"]);
const VALID_MODES = new Set(["zh", "en", "code", "numbers", "other", ""]);
const ANON_ID_RE = /^[a-zA-Z0-9_-]{8,36}$/;
const LOCAL_ORIGIN_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;
const BOT_UA_RE =
  /bot|crawler|spider|slurp|headless|lighthouse|pagespeed|curl|wget|python-requests|python-urllib|go-http-client|scrapy|axios|node-fetch|postman|insomnia/i;

// Per-isolate sliding-window rate limit (80 events / 10 min per IP)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_EVENTS_PER_WINDOW = 80;
const MAX_TRACKED_IPS = 2000;
const ipHits = new Map<string, number[]>();

// Short visit deduplication window to absorb rapid refreshes / StrictMode double-mounts
const VISIT_DEDUPE_MS = 60 * 1000;
const MAX_TRACKED_VISITS = 2000;
const recentVisits = new Map<string, number>();

function isAllowedOrigin(origin: string): boolean {
  return ALLOWED_ORIGINS.has(origin) || LOCAL_ORIGIN_RE.test(origin);
}

function resolveRequestOrigin(request: Request): string | null {
  const origin = request.headers.get("Origin");
  if (origin) {
    return isAllowedOrigin(origin) ? origin : null;
  }
  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return isAllowedOrigin(refOrigin) ? refOrigin : null;
    } catch {
      return null;
    }
  }
  return null;
}

function isOriginCompatibleWithHost(origin: string, host: string): boolean {
  if (LOCAL_ORIGIN_RE.test(origin)) return true;
  if (host === "keytrace.me") {
    return origin === "https://keytrace.me" || origin === "https://www.keytrace.me";
  }
  if (host === "app.keytrace.me") {
    return origin === "https://app.keytrace.me";
  }
  return false;
}

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("Origin");
  if (!origin || !isAllowedOrigin(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function isRateLimited(ip: string, now: number): boolean {
  const existing = ipHits.get(ip) ?? [];
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= MAX_EVENTS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);

  if (ipHits.size > MAX_TRACKED_IPS) {
    const oldestKey = ipHits.keys().next().value;
    if (oldestKey) ipHits.delete(oldestKey);
  }
  return false;
}

function isDuplicateVisit(anonId: string, event: string, now: number): boolean {
  if (event !== "site_visit" && event !== "app_visit") return false;
  const key = `${anonId}:${event}`;
  const prev = recentVisits.get(key);
  if (prev !== undefined && now - prev < VISIT_DEDUPE_MS) {
    return true;
  }
  recentVisits.set(key, now);
  if (recentVisits.size > MAX_TRACKED_VISITS) {
    const oldestKey = recentVisits.keys().next().value;
    if (oldestKey) recentVisits.delete(oldestKey);
  }
  return false;
}

function parseCoarseOs(ua: string): string {
  if (/Windows/i.test(ua)) return "Windows";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Android/i.test(ua)) return "Android";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Other";
}

function cleanRefHost(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim().slice(0, 200);
  if (!trimmed) return "";
  try {
    if (trimmed.includes("://")) {
      return new URL(trimmed).hostname.slice(0, 64);
    }
    return trimmed.replace(/[^a-zA-Z0-9.-]/g, "").slice(0, 64);
  } catch {
    return "";
  }
}

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const headers = { "Cache-Control": "no-store", ...corsHeaders(request) };
  if (!env.DB) {
    return new Response(null, { status: 204, headers });
  }

  // 1. Require a trusted Origin or Referer (blocks raw curl/script spam)
  const trustedOrigin = resolveRequestOrigin(request);
  if (!trustedOrigin) {
    return new Response(null, { status: 403, headers });
  }

  // 2. Silently drop automated bots / crawlers before hitting D1
  const ua = request.headers.get("User-Agent") ?? "";
  if (!ua || BOT_UA_RE.test(ua)) {
    return new Response(null, { status: 204, headers });
  }

  // 3. Per-IP sliding-window rate limit
  const now = Date.now();
  const clientIp =
    request.headers.get("CF-Connecting-IP") ??
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "unknown";
  if (isRateLimited(clientIp, now)) {
    return new Response(null, { status: 429, headers });
  }

  let body: TelemetryPayload;
  try {
    const text = await request.text();
    if (!text || text.length > 1024) {
      return new Response(null, { status: 400, headers });
    }
    body = JSON.parse(text) as TelemetryPayload;
  } catch {
    return new Response(null, { status: 400, headers });
  }

  const anonId = typeof body.anon_id === "string" ? body.anon_id.trim() : "";
  const event = typeof body.event === "string" ? body.event.trim() : "";
  const rawHost = typeof body.host === "string" ? body.host.trim().toLowerCase() : "";
  const host = VALID_HOSTS.has(rawHost) ? rawHost : "";
  const rawMode = typeof body.mode === "string" ? body.mode.trim().toLowerCase() : "";
  const mode = VALID_MODES.has(rawMode) ? rawMode : "";

  if (!ANON_ID_RE.test(anonId) || !VALID_EVENTS.has(event) || !host) {
    return new Response(null, { status: 400, headers });
  }

  // 4. Prevent cross-host event spoofing
  if (!isOriginCompatibleWithHost(trustedOrigin, host)) {
    return new Response(null, { status: 403, headers });
  }

  // 5. Deduplicate rapid repeat page visits within 60s
  if (isDuplicateVisit(anonId, event, now)) {
    return new Response(null, { status: 204, headers });
  }

  let durationSec = 0;
  if (typeof body.duration_sec === "number" && Number.isFinite(body.duration_sec)) {
    durationSec = Math.max(0, Math.min(3600, Math.round(body.duration_sec)));
  }

  const cf = (request as Request & { cf?: { country?: string } }).cf;
  const country = typeof cf?.country === "string" ? cf.country.slice(0, 4) : "XX";
  const os = parseCoarseOs(ua);
  const ref = cleanRefHost(body.ref);
  const ts = Math.floor(now / 1000);

  try {
    await env.DB.prepare(
      "INSERT INTO events (ts, anon_id, host, event, mode, duration_sec, country, os, ref) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
      .bind(ts, anonId, host, event, mode, durationSec, country, os, ref)
      .run();
  } catch {
    // Best-effort telemetry: never break client UX
  }

  return new Response(null, { status: 204, headers });
};
