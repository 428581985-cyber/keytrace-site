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

function resolveAllowedOrigin(request: Request): string | null {
  const origin = request.headers.get("Origin");
  if (!origin) return null;
  if (ALLOWED_ORIGINS.has(origin)) return origin;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return origin;
  return null;
}

function corsHeaders(request: Request): Record<string, string> {
  const origin = resolveAllowedOrigin(request);
  if (!origin) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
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

  let durationSec = 0;
  if (typeof body.duration_sec === "number" && Number.isFinite(body.duration_sec)) {
    durationSec = Math.max(0, Math.min(3600, Math.round(body.duration_sec)));
  }

  const cf = (request as Request & { cf?: { country?: string } }).cf;
  const country = typeof cf?.country === "string" ? cf.country.slice(0, 4) : "XX";
  const os = parseCoarseOs(request.headers.get("User-Agent") ?? "");
  const ref = cleanRefHost(body.ref);
  const ts = Math.floor(Date.now() / 1000);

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
