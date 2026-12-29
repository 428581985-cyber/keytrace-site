interface Env {
  GITHUB_TOKEN?: string;
}

interface ReleaseMetadata {
  tagName: string;
  name: string;
  downloadUrl: string;
  htmlUrl: string;
  source: "r2" | "github";
  sha256?: string;
  size?: number;
}

interface R2LatestManifest {
  tagName?: string;
  name?: string;
  url?: string;
  githubUrl?: string;
  sha256?: string;
  size?: number;
}

interface GitHubRelease {
  tag_name?: string;
  html_url?: string;
  assets?: Array<{ name?: string; browser_download_url?: string }>;
}

const REPO = "428581985-cyber/keytrace";
const RELEASE_URL = `https://github.com/${REPO}/releases/latest`;
const RELEASE_API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const R2_ORIGIN = "https://dl.keytrace.me";
const R2_LATEST_URL = `${R2_ORIGIN}/latest.json`;
const DIRECT_URL = "https://keytrace.me/api/download";
const METADATA_TTL_MS = 5 * 60 * 1000;
const CACHE_CONTROL = "public, max-age=300";
const FORWARDED_HEADERS = ["Content-Length", "Content-Range", "Accept-Ranges", "ETag"];

let cached: { metadata: ReleaseMetadata; expiresAt: number } | null = null;

const ALLOWED_EXACT_ORIGINS = new Set([
  "https://keytrace.me",
  "https://www.keytrace.me",
  "https://app.keytrace.me",
]);

function buildCorsHeaders(request: Request): Record<string, string> {
  const headers: Record<string, string> = { Vary: "Origin" };
  const origin = request.headers.get("Origin");
  if (
    origin &&
    (ALLOWED_EXACT_ORIGINS.has(origin) ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin))
  ) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, HEAD, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, Range";
    headers["Access-Control-Expose-Headers"] =
      "Content-Disposition, Content-Length, Content-Range, Accept-Ranges, ETag, Location";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

async function resolveFromR2(): Promise<ReleaseMetadata | null> {
  try {
    const response = await fetch(R2_LATEST_URL, {
      headers: { Accept: "application/json", "User-Agent": "keytrace-site-download" },
    });
    if (!response.ok) {
      await response.body?.cancel();
      return null;
    }
    const manifest = (await response.json()) as R2LatestManifest;
    if (!manifest.tagName || !manifest.name || !manifest.url) {
      return null;
    }
    if (!/^KeyTrace-(?:Setup-)?.*-win-x64\.exe$/i.test(manifest.name)) {
      return null;
    }
    const parsed = new URL(manifest.url);
    if (
      parsed.origin !== R2_ORIGIN ||
      parsed.username ||
      parsed.password ||
      !parsed.pathname.endsWith(`/${manifest.name}`)
    ) {
      return null;
    }
    return {
      tagName: manifest.tagName,
      name: manifest.name,
      downloadUrl: parsed.href,
      htmlUrl: manifest.githubUrl || RELEASE_URL,
      source: "r2",
      sha256: manifest.sha256,
      size: manifest.size,
    };
  } catch {
    return null;
  }
}

async function resolveFromGitHub(env: Env): Promise<ReleaseMetadata> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "keytrace-site-download",
  };
  if (env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  }

  const response = await fetch(RELEASE_API_URL, { headers });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error("Unable to resolve the latest release");
  }

  const release = (await response.json()) as GitHubRelease;
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const asset =
    assets.find((item) => /^KeyTrace-Setup-.*-win-x64\.exe$/i.test(item?.name ?? "")) ??
    assets.find((item) => /^KeyTrace-.*-win-x64\.exe$/i.test(item?.name ?? ""));
  if (!release.tag_name || !asset?.name || !asset.browser_download_url) {
    throw new Error("No Windows installer found in the latest release");
  }

  const downloadUrl = new URL(asset.browser_download_url);
  if (
    downloadUrl.origin !== "https://github.com" ||
    downloadUrl.username ||
    downloadUrl.password ||
    !downloadUrl.pathname.startsWith(`/${REPO}/releases/download/`)
  ) {
    throw new Error("Unexpected installer URL");
  }

  return {
    tagName: release.tag_name,
    name: asset.name,
    downloadUrl: downloadUrl.href,
    htmlUrl: release.html_url || RELEASE_URL,
    source: "github",
  };
}

async function resolveRelease(env: Env): Promise<ReleaseMetadata> {
  if (cached && cached.expiresAt > Date.now()) return cached.metadata;
  const metadata = (await resolveFromR2()) ?? (await resolveFromGitHub(env));
  cached = { metadata, expiresAt: Date.now() + METADATA_TTL_MS };
  return metadata;
}

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  return new Response(null, { status: 204, headers: buildCorsHeaders(request) });
};

const handleDownload: PagesFunction<Env> = async ({ request, env }) => {
  const corsHeaders = buildCorsHeaders(request);
  try {
    const release = await resolveRelease(env);
    if (request.method === "GET" && new URL(request.url).searchParams.get("format") === "json") {
      return new Response(
        JSON.stringify({
          tagName: release.tagName,
          name: release.name,
          directUrl: DIRECT_URL,
          downloadUrl: release.downloadUrl,
          source: release.source,
          sha256: release.sha256 ?? null,
          size: release.size ?? null,
          githubUrl: release.htmlUrl,
        }),
        {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": CACHE_CONTROL,
            ...corsHeaders,
          },
        },
      );
    }

    // Primary path: redirect straight to Cloudflare R2 custom domain (dl.keytrace.me)
    // for full CDN speed, Range resume, and zero Worker streaming overhead.
    if (release.source === "r2") {
      return new Response(null, {
        status: 302,
        statusText: "Found",
        headers: {
          Location: release.downloadUrl,
          "Cache-Control": CACHE_CONTROL,
          ...corsHeaders,
        },
      });
    }

    // Fallback path: stream from GitHub Releases if R2 manifest is temporarily unavailable.
    const upstreamHeaders: Record<string, string> = {};
    const range = request.headers.get("Range");
    if (range) upstreamHeaders.Range = range;
    const upstream = await fetch(release.downloadUrl, {
      method: request.method === "HEAD" ? "HEAD" : "GET",
      redirect: "follow",
      headers: upstreamHeaders,
    });
    if (upstream.status !== 200 && upstream.status !== 206) {
      await upstream.body?.cancel();
      throw new Error("Unable to download the installer");
    }

    const sanitizedAssetName = release.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const headers = new Headers({
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${sanitizedAssetName}"`,
      "Cache-Control": CACHE_CONTROL,
      ...corsHeaders,
    });
    for (const name of FORWARDED_HEADERS) {
      const value = upstream.headers.get(name);
      if (value !== null) headers.set(name, value);
    }
    return new Response(request.method === "HEAD" ? null : upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch {
    return new Response(null, {
      status: 302,
      statusText: "Found",
      headers: { Location: RELEASE_URL, "Cache-Control": "no-store", ...corsHeaders },
    });
  }
};

export const onRequestGet: PagesFunction<Env> = handleDownload;
export const onRequestHead: PagesFunction<Env> = handleDownload;
