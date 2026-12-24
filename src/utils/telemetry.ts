const ANON_KEY = "kt_anon_id";
const NOTRACK_KEY = "kt_notrack";

function getOrCreateAnonId(): string | null {
  try {
    if (typeof window === "undefined") return null;
    if (window.location.search.includes("notrack=1")) {
      window.localStorage.setItem(NOTRACK_KEY, "1");
      return null;
    }
    if (window.localStorage.getItem(NOTRACK_KEY) === "1") return null;

    let id = window.localStorage.getItem(ANON_KEY);
    if (!id || !/^[a-zA-Z0-9_-]{8,36}$/.test(id)) {
      const rand =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID().replace(/-/g, "").slice(0, 16)
          : `${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      id = `u_${rand}`;
      window.localStorage.setItem(ANON_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

export type SiteEventName = "site_visit" | "cta_practice" | "cta_download";

export function trackSiteEvent(event: SiteEventName): void {
  try {
    if (typeof window === "undefined") return;
    const host = window.location.hostname.toLowerCase();
    if (host !== "keytrace.me" && host !== "www.keytrace.me") return;

    const anonId = getOrCreateAnonId();
    if (!anonId) return;

    const payload = JSON.stringify({
      anon_id: anonId,
      host: "keytrace.me",
      event,
      ref: document.referrer || "",
    });

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon("/api/t", new Blob([payload], { type: "text/plain" }));
    } else {
      void fetch("/api/t", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: payload,
        keepalive: true,
      });
    }
  } catch {
    // Never affect user experience
  }
}
