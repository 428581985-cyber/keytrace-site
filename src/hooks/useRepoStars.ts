import { useEffect, useState } from "react";

export const STAR_DISPLAY_THRESHOLD = 20;
const REPO_API_URL = "https://api.github.com/repos/428581985-cyber/keytrace-web";
const CACHE_KEY = "keytrace-stars-cache";
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedStars {
  count: number;
  ts: number;
}

function readCachedStars(): number | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedStars>;
    if (
      typeof parsed.count === "number" &&
      typeof parsed.ts === "number" &&
      Date.now() - parsed.ts < CACHE_TTL_MS
    ) {
      return parsed.count;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeCachedStars(count: number): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ count, ts: Date.now() }));
  } catch {
    // Ignore storage errors
  }
}

export function formatStarCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(count);
}

export function useRepoStars() {
  const [stars, setStars] = useState<number | null>(() => readCachedStars());

  useEffect(() => {
    const cached = readCachedStars();
    if (cached !== null) {
      setStars(cached);
      return;
    }

    const controller = new AbortController();

    async function fetchStars() {
      try {
        const res = await fetch(REPO_API_URL, {
          headers: { Accept: "application/vnd.github+json" },
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { stargazers_count?: unknown };
        if (typeof data.stargazers_count === "number") {
          setStars(data.stargazers_count);
          writeCachedStars(data.stargazers_count);
        }
      } catch {
        // Ignore offline/aborted/rate-limited errors
      }
    }

    void fetchStars();
    return () => controller.abort();
  }, []);

  return stars;
}
