interface Env {
  GITHUB_TOKEN?: string;
  FEEDBACK_REPO?: string;
}

interface GitHubIssueResponse {
  number?: number;
  title?: string;
  state?: string;
  state_reason?: string | null;
  html_url?: string;
  updated_at?: string | null;
  closed_at?: string | null;
  pull_request?: unknown;
}

export interface IssueStatusItem {
  number: number;
  title: string;
  state: "open" | "closed";
  stateReason: string | null;
  url: string;
  updatedAt: string | null;
  closedAt: string | null;
}

const MAX_IDS_PER_REQUEST = 10;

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
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(
  request: Request,
  data: unknown,
  status = 200,
  cacheControl = "public, max-age=120",
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
      ...buildCorsHeaders(request),
    },
  });
}

function parseIssueIds(raw: string | null): number[] {
  if (!raw) return [];
  const seen = new Set<number>();
  const result: number[] = [];
  for (const part of raw.split(",")) {
    const trimmed = part.trim().replace(/^#/, "");
    if (!/^\d+$/.test(trimmed)) continue;
    const num = Number.parseInt(trimmed, 10);
    if (!Number.isSafeInteger(num) || num <= 0 || num > 1_000_000) continue;
    if (seen.has(num)) continue;
    seen.add(num);
    result.push(num);
    if (result.length >= MAX_IDS_PER_REQUEST) break;
  }
  return result;
}

function buildGitHubHeaders(token: string | undefined): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "keytrace-site-feedback",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchSingleIssue(
  repo: string,
  issueId: number,
  headers: Record<string, string>,
): Promise<{ status: "ok"; item: IssueStatusItem } | { status: "not_found" } | { status: "error" }> {
  const res = await fetch(`https://api.github.com/repos/${repo}/issues/${issueId}`, {
    method: "GET",
    headers,
  });
  if (res.status === 404 || res.status === 410) {
    return { status: "not_found" };
  }
  if (!res.ok) {
    return { status: "error" };
  }
  const data = (await res.json()) as GitHubIssueResponse;
  if (data.pull_request != null || typeof data.number !== "number") {
    return { status: "not_found" };
  }

  return {
    status: "ok",
    item: {
      number: data.number,
      title: typeof data.title === "string" ? data.title : `#${data.number}`,
      state: data.state === "closed" ? "closed" : "open",
      stateReason: typeof data.state_reason === "string" ? data.state_reason : null,
      url:
        typeof data.html_url === "string" && data.html_url
          ? data.html_url
          : `https://github.com/${repo}/issues/${data.number}`,
      updatedAt: typeof data.updated_at === "string" ? data.updated_at : null,
      closedAt: typeof data.closed_at === "string" ? data.closed_at : null,
    },
  };
}

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(request),
  });
};

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const ids = parseIssueIds(url.searchParams.get("ids"));
  if (ids.length === 0) {
    return jsonResponse(request, { ok: true, issues: [], notFound: [] }, 200, "no-store");
  }

  const repo = env.FEEDBACK_REPO?.trim() || "428581985-cyber/keytrace-web";
  const token = env.GITHUB_TOKEN?.trim();
  const headers = buildGitHubHeaders(token);

  try {
    const results = await Promise.all(
      ids.map(async (id) => ({ id, result: await fetchSingleIssue(repo, id, headers) })),
    );

    const issues: IssueStatusItem[] = [];
    const notFound: number[] = [];
    let errorCount = 0;

    for (const entry of results) {
      if (entry.result.status === "ok") {
        issues.push(entry.result.item);
      } else if (entry.result.status === "not_found") {
        notFound.push(entry.id);
      } else {
        errorCount += 1;
      }
    }

    if (issues.length === 0 && notFound.length === 0 && errorCount > 0) {
      return jsonResponse(
        request,
        { ok: false, error: "github_api_error" },
        502,
        "no-store",
      );
    }

    return jsonResponse(request, { ok: true, issues, notFound }, 200);
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "upstream_unreachable" },
      502,
      "no-store",
    );
  }
};
