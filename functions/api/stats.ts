interface Env {
  DB?: D1Database;
  STATS_SECRET?: string;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const secret = env.STATS_SECRET?.trim();
  if (!secret) {
    return json({ ok: false, error: "stats_secret_not_configured" }, 503);
  }

  const auth = request.headers.get("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !constantTimeEqual(token, secret)) {
    return json({ ok: false, error: "unauthorized" }, 401);
  }

  if (!env.DB) {
    return json({ ok: false, error: "db_not_bound" }, 503);
  }

  const url = new URL(request.url);
  const daysParam = Number(url.searchParams.get("days") ?? "14");
  const days = Number.isFinite(daysParam) ? Math.max(1, Math.min(90, Math.round(daysParam))) : 14;
  const userFilter = (url.searchParams.get("anon_id") ?? "").trim();

  const nowSec = Math.floor(Date.now() / 1000);
  const sinceSec = nowSec - days * 86400;

  if (userFilter) {
    const rows = await env.DB.prepare(
      `SELECT datetime(ts, 'unixepoch', '+8 hours') AS time_cst, host, event, mode, duration_sec, country, os, ref
       FROM events WHERE anon_id = ? ORDER BY ts DESC LIMIT 100`,
    )
      .bind(userFilter)
      .all();
    return json({ ok: true, anon_id: userFilter, events: rows.results });
  }

  const [funnelRow, dailyRows, modeRows, retentionRow, userRows] = await Promise.all([
    env.DB.prepare(
      `SELECT
         COUNT(DISTINCT CASE WHEN event = 'site_visit' THEN anon_id END) AS site_uv,
         COUNT(DISTINCT CASE WHEN event = 'cta_practice' THEN anon_id END) AS cta_practice_uv,
         COUNT(DISTINCT CASE WHEN event = 'cta_download' THEN anon_id END) AS cta_download_uv,
         COUNT(DISTINCT CASE WHEN event = 'app_visit' THEN anon_id END) AS app_uv,
         COUNT(DISTINCT CASE WHEN event = 'lesson_complete' THEN anon_id END) AS activated_typists,
         COUNT(CASE WHEN event = 'lesson_complete' THEN 1 END) AS total_lessons,
         COALESCE(SUM(CASE WHEN event = 'lesson_complete' THEN duration_sec ELSE 0 END), 0) AS total_practice_sec
       FROM events
       WHERE event IN ('site_visit', 'cta_practice', 'cta_download', 'app_visit', 'lesson_complete')
         AND ts >= ?`,
    )
      .bind(sinceSec)
      .first<Record<string, number>>(),

    env.DB.prepare(
      `SELECT
         date(ts, 'unixepoch', '+8 hours') AS day_cst,
         COUNT(DISTINCT CASE WHEN event = 'site_visit' THEN anon_id END) AS site_uv,
         COUNT(DISTINCT CASE WHEN event = 'cta_practice' THEN anon_id END) AS cta_practice_uv,
         COUNT(DISTINCT CASE WHEN event = 'app_visit' THEN anon_id END) AS app_uv,
         COUNT(DISTINCT CASE WHEN event = 'lesson_complete' THEN anon_id END) AS active_typists,
         COUNT(CASE WHEN event = 'lesson_complete' THEN 1 END) AS lessons,
         ROUND(COALESCE(SUM(CASE WHEN event = 'lesson_complete' THEN duration_sec ELSE 0 END), 0) / 60.0, 1) AS practice_min
       FROM events
       WHERE event IN ('site_visit', 'cta_practice', 'cta_download', 'app_visit', 'lesson_complete')
         AND ts >= ?
       GROUP BY day_cst ORDER BY day_cst ASC`,
    )
      .bind(sinceSec)
      .all(),

    env.DB.prepare(
      `SELECT
         mode,
         COUNT(*) AS lessons,
         COUNT(DISTINCT anon_id) AS typists,
         ROUND(COALESCE(SUM(duration_sec), 0) / 60.0, 1) AS practice_min
       FROM events
       WHERE ts >= ? AND event = 'lesson_complete'
       GROUP BY mode ORDER BY lessons DESC`,
    )
      .bind(sinceSec)
      .all(),

    env.DB.prepare(
      `SELECT
         COUNT(*) AS all_time_typists,
         SUM(CASE WHEN active_days >= 2 THEN 1 ELSE 0 END) AS multi_day_typists,
         SUM(CASE WHEN active_days >= 3 THEN 1 ELSE 0 END) AS loyal_3d_typists,
         SUM(CASE WHEN active_days >= 7 THEN 1 ELSE 0 END) AS loyal_7d_typists
       FROM (
         SELECT anon_id, COUNT(DISTINCT date(ts, 'unixepoch', '+8 hours')) AS active_days
         FROM events WHERE event = 'lesson_complete'
         GROUP BY anon_id
       )`,
    ).first<Record<string, number>>(),

    env.DB.prepare(
      `SELECT
         anon_id,
         MAX(country) AS country,
         MAX(os) AS os,
         MIN(date(ts, 'unixepoch', '+8 hours')) AS first_day,
         MAX(date(ts, 'unixepoch', '+8 hours')) AS last_day,
         COUNT(DISTINCT date(ts, 'unixepoch', '+8 hours')) AS active_days,
         COUNT(*) AS lessons,
         ROUND(COALESCE(SUM(duration_sec), 0) / 60.0, 1) AS practice_min,
         GROUP_CONCAT(DISTINCT mode) AS modes
       FROM events
       WHERE event = 'lesson_complete'
       GROUP BY anon_id
       ORDER BY active_days DESC, lessons DESC
       LIMIT 30`,
    ).all(),
  ]);

  const f = funnelRow ?? {};
  const siteUv = Number(f.site_uv ?? 0);
  const ctaPracticeUv = Number(f.cta_practice_uv ?? 0);
  const appUv = Number(f.app_uv ?? 0);
  const activated = Number(f.activated_typists ?? 0);

  return json({
    ok: true,
    window_days: days,
    funnel: {
      site_uv: siteUv,
      cta_practice_uv: ctaPracticeUv,
      cta_download_uv: Number(f.cta_download_uv ?? 0),
      app_uv: appUv,
      activated_typists: activated,
      total_lessons: Number(f.total_lessons ?? 0),
      total_practice_min: Number(((Number(f.total_practice_sec ?? 0)) / 60).toFixed(1)),
      site_to_cta_pct: siteUv > 0 ? Number(((ctaPracticeUv / siteUv) * 100).toFixed(1)) : 0,
      app_to_activated_pct: appUv > 0 ? Number(((activated / appUv) * 100).toFixed(1)) : 0,
    },
    retention: {
      all_time_typists: Number(retentionRow?.all_time_typists ?? 0),
      multi_day_typists: Number(retentionRow?.multi_day_typists ?? 0),
      loyal_3d_typists: Number(retentionRow?.loyal_3d_typists ?? 0),
      loyal_7d_typists: Number(retentionRow?.loyal_7d_typists ?? 0),
    },
    daily_cst: dailyRows.results,
    modes: modeRows.results,
    top_users: userRows.results,
  });
};
