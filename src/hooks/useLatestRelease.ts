import { useEffect, useState } from "react";

export interface ReleaseInfo {
  tagName: string;
  publishedAt: string | null;
  releaseUrl: string;
  exeAssetName: string | null;
  exeDownloadUrl: string | null;
  exeSizeMb: string | null;
  zipAssetName: string | null;
  zipDownloadUrl: string | null;
  zipSizeMb: string | null;
  isFallback: boolean;
}

const DIRECT_DOWNLOAD_URL = "https://keytrace.me/api/download";
const RELEASES_FALLBACK_URL = "https://github.com/428581985-cyber/keytrace/releases";

const FALLBACK_RELEASE: ReleaseInfo = {
  tagName: "latest",
  publishedAt: null,
  releaseUrl: RELEASES_FALLBACK_URL,
  exeAssetName: null,
  exeDownloadUrl: DIRECT_DOWNLOAD_URL,
  exeSizeMb: null,
  zipAssetName: null,
  zipDownloadUrl: null,
  zipSizeMb: null,
  isFallback: true,
};

interface DirectDownloadResponse {
  tagName?: string;
  name?: string;
  directUrl?: string;
  downloadUrl?: string;
  size?: number | null;
  githubUrl?: string;
}

interface GitHubAsset {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

interface GitHubReleaseResponse {
  tag_name?: string;
  published_at?: string;
  html_url?: string;
  assets?: GitHubAsset[];
}

export function useLatestRelease() {
  const [release, setRelease] = useState<ReleaseInfo>(FALLBACK_RELEASE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFromDirectApi(): Promise<ReleaseInfo | null> {
      try {
        const res = await fetch("/api/download?format=json", {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!res.ok) return null;
        const data = (await res.json()) as DirectDownloadResponse;
        if (!data.tagName) return null;
        return {
          tagName: data.tagName,
          publishedAt: null,
          releaseUrl: data.githubUrl || RELEASES_FALLBACK_URL,
          exeAssetName: data.name ?? null,
          exeDownloadUrl: data.downloadUrl || data.directUrl || DIRECT_DOWNLOAD_URL,
          exeSizeMb:
            typeof data.size === "number" && data.size > 0
              ? (data.size / (1024 * 1024)).toFixed(1)
              : null,
          zipAssetName: null,
          zipDownloadUrl: null,
          zipSizeMb: null,
          isFallback: false,
        };
      } catch {
        return null;
      }
    }

    async function fetchRelease() {
      try {
        const direct = await fetchFromDirectApi();
        if (direct) {
          setRelease(direct);
          return;
        }

        const res = await fetch(
          "https://api.github.com/repos/428581985-cyber/keytrace/releases/latest",
          {
            headers: { Accept: "application/vnd.github+json" },
            signal: controller.signal,
          },
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as GitHubReleaseResponse;
        const assets = Array.isArray(data.assets) ? data.assets : [];
        const exeAsset =
          assets.find(
            (a) =>
              typeof a.name === "string" &&
              /^KeyTrace-Setup-.*-win-x64\.exe$/i.test(a.name),
          ) ??
          assets.find(
            (a) =>
              typeof a.name === "string" &&
              /^KeyTrace-.*-win-x64\.exe$/i.test(a.name),
          ) ??
          assets.find(
            (a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".exe"),
          );
        const zipAsset =
          assets.find(
            (a) =>
              typeof a.name === "string" &&
              /^KeyTrace-.*-win-x64\.zip$/i.test(a.name),
          ) ??
          assets.find(
            (a) =>
              typeof a.name === "string" &&
              a.name.toLowerCase().endsWith(".zip") &&
              a.name.toLowerCase().includes("win"),
          ) ??
          assets.find(
            (a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".zip"),
          );

        setRelease({
          tagName: data.tag_name ?? "latest",
          publishedAt: data.published_at ? data.published_at.slice(0, 10) : null,
          releaseUrl: data.html_url ?? RELEASES_FALLBACK_URL,
          exeAssetName: exeAsset?.name ?? null,
          exeDownloadUrl: DIRECT_DOWNLOAD_URL,
          exeSizeMb:
            typeof exeAsset?.size === "number"
              ? (exeAsset.size / (1024 * 1024)).toFixed(1)
              : null,
          zipAssetName: zipAsset?.name ?? null,
          zipDownloadUrl: zipAsset?.browser_download_url ?? null,
          zipSizeMb:
            typeof zipAsset?.size === "number"
              ? (zipAsset.size / (1024 * 1024)).toFixed(1)
              : null,
          isFallback: false,
        });
      } catch {
        setRelease(FALLBACK_RELEASE);
      } finally {
        setLoading(false);
      }
    }

    void fetchRelease();
    return () => controller.abort();
  }, []);

  return { release, loading };
}
