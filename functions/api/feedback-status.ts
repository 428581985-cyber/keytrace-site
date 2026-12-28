interface Env {
  GITHUB_TOKEN?: string;
  FEEDBACK_REPO?: string;
}

export type IssueStage = "submitted" | "todo" | "in_progress" | "completed" | "closed";

interface GitHubIssueResponse {
  number?: number;
  title?: string;
  state?: string;
  state_reason?: string | null;
  html_url?: string;
  updated_at?: string | null;
  closed_at?: string | null;
  labels?: Array<{ name?: string } | string>;
  pull_request?: unknown;
}

export interface IssueStatusItem {
  number: number;
  title: string;
  state: "open" | "closed";
  stateReason: string | null;
  projectStatus: string | null;
  stage: IssueStage;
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

function deriveIssueStage({
  state,
  stateReason,
  projectStatus,
  labels,
}: {
  state: "open" | "closed";
  stateReason: string | null;
  projectStatus: string | null;
  labels: readonly string[];
}): IssueStage {
  if (state === "closed") {
    const reason = (stateReason ?? "").toLowerCase();
    if (reason === "not_planned" || reason === "duplicate") {
      return "closed";
    }
    return "completed";
  }

  const pStatus = (projectStatus ?? "").trim().toLowerCase();
  if (pStatus) {
    if (
      pStatus.includes("done") ||
      pStatus.includes("complete") ||
      pStatus.includes("resolved") ||
      pStatus.includes("shipped")
    ) {
      return "completed";
    }
    if (
      pStatus.includes("progress") ||
      pStatus.includes("review") ||
      pStatus.includes("doing") ||
      pStatus.includes("working") ||
      pStatus === "wip"
    ) {
      return "in_progress";
    }
    if (
      pStatus.includes("todo") ||
      pStatus.includes("to do") ||
      pStatus.includes("ready") ||
      pStatus.includes("backlog") ||
      pStatus.includes("planned") ||
      pStatus.includes("queued")
    ) {
      return "todo";
    }
  }

  for (const rawLabel of labels) {
    const label = rawLabel.trim().toLowerCase();
    if (
      label === "in-progress" ||
      label === "in progress" ||
      label === "status:in-progress" ||
      label === "wip"
    ) {
      return "in_progress";
    }
    if (
      label === "todo" ||
      label === "status:todo" ||
      label === "planned" ||
      label === "backlog" ||
      label === "ready"
    ) {
      return "todo";
    }
  }

  return "submitted";
}

function normalizeStateReason(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  return raw.trim().toLowerCase();
}

interface GraphQLIssueNode {
  number?: number;
  title?: string;
  state?: string;
  stateReason?: string | null;
  url?: string;
  updatedAt?: string | null;
  closedAt?: string | null;
  labels?: { nodes?: Array<{ name?: string } | null> | null } | null;
  projectItems?: {
    nodes?: Array<{
      fieldValueByName?: { name?: string | null } | null;
    } | null> | null;
  } | null;
}

async function fetchViaGraphQL(
  repo: string,
  ids: readonly number[],
  token: string,
): Promise<{ issues: IssueStatusItem[]; notFound: number[] } | null> {
  const [owner, name] = repo.split("/");
  if (!owner || !name) return null;

  const issueFragments = ids
    .map(
      (id) => `
      i_${id}: issue(number: ${id}) {
        number
        title
        state
        stateReason
        url
        updatedAt
        closedAt
        labels(first: 20) { nodes { name } }
        projectItems(first: 10) {
          nodes {
            fieldValueByName(name: "Status") {
              ... on ProjectV2ItemFieldSingleSelectValue { name }
            }
          }
        }
      }`,
    )
    .join("\n");

  const query = `query($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      ${issueFragments}
    }
  }`;

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "keytrace-site-feedback",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, variables: { owner, name } }),
    });
    if (!res.ok) return null;

    const payload = (await res.json()) as {
      data?: { repository?: Record<string, GraphQLIssueNode | null> | null } | null;
      errors?: Array<{ type?: string; message?: string; path?: unknown[] }>;
    };
    const repoData = payload.data?.repository;
    if (!repoData) return null;

    // If token lacks read:project scope, GraphQL still returns repository data with
    // projectItems=null and a FORBIDDEN error; we accept it cleanly and still parse labels!
    const issues: IssueStatusItem[] = [];
    const notFound: number[] = [];

    for (const id of ids) {
      const node = repoData[`i_${id}`];
      if (!node || typeof node.number !== "number") {
        notFound.push(id);
        continue;
      }
      const state: "open" | "closed" =
        String(node.state ?? "").toUpperCase() === "CLOSED" ? "closed" : "open";
      const stateReason = normalizeStateReason(node.stateReason);
      const labels = (node.labels?.nodes ?? [])
        .map((n) => (typeof n?.name === "string" ? n.name : ""))
        .filter(Boolean);
      const projectStatus =
        (node.projectItems?.nodes ?? [])
          .map((item) => item?.fieldValueByName?.name)
          .find((val): val is string => typeof val === "string" && val.trim().length > 0) ??
        null;

      issues.push({
        number: node.number,
        title: typeof node.title === "string" && node.title ? node.title : `#${node.number}`,
        state,
        stateReason,
        projectStatus,
        stage: deriveIssueStage({ state, stateReason, projectStatus, labels }),
        url:
          typeof node.url === "string" && node.url
            ? node.url
            : `https://github.com/${repo}/issues/${node.number}`,
        updatedAt: typeof node.updatedAt === "string" ? node.updatedAt : null,
        closedAt: typeof node.closedAt === "string" ? node.closedAt : null,
      });
    }

    return { issues, notFound };
  } catch {
    return null;
  }
}

async function fetchSingleIssueRest(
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

  const state: "open" | "closed" = data.state === "closed" ? "closed" : "open";
  const stateReason = normalizeStateReason(data.state_reason);
  const labels = Array.isArray(data.labels)
    ? data.labels
        .map((l) => (typeof l === "string" ? l : typeof l?.name === "string" ? l.name : ""))
        .filter(Boolean)
    : [];

  return {
    status: "ok",
    item: {
      number: data.number,
      title: typeof data.title === "string" ? data.title : `#${data.number}`,
      state,
      stateReason,
      projectStatus: null,
      stage: deriveIssueStage({ state, stateReason, projectStatus: null, labels }),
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

  try {
    if (token) {
      const gql = await fetchViaGraphQL(repo, ids, token);
      if (gql != null) {
        return jsonResponse(request, {
          ok: true,
          issues: gql.issues,
          notFound: gql.notFound,
        });
      }
    }

    const headers = buildGitHubHeaders(token);
    const results = await Promise.all(
      ids.map(async (id) => ({ id, result: await fetchSingleIssueRest(repo, id, headers) })),
    );

    const issues: IssueStatusItem[] = [];
    const notFound: number[] = [];
    let failedCount = 0;

    for (const { id, result } of results) {
      if (result.status === "ok") {
        issues.push(result.item);
      } else if (result.status === "not_found") {
        notFound.push(id);
      } else {
        failedCount += 1;
      }
    }

    if (issues.length === 0 && notFound.length === 0 && failedCount > 0) {
      return jsonResponse(request, { ok: false, error: "github_error" }, 502, "no-store");
    }

    return jsonResponse(request, { ok: true, issues, notFound });
  } catch {
    return jsonResponse(request, { ok: false, error: "upstream_error" }, 502, "no-store");
  }
};
