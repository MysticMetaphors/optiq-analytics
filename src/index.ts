import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";

import { matchRoute } from "./routes.js";

export type Options = {
  /** The website's ID, shown in Optiq. It is public, not a secret. */
  siteId: string;
  /** Where Optiq receives data, for example https://your-optiq.app/api/collect */
  endpoint: string;
  /**
   * Addresses with a changing part, such as "/blog/:slug", so their pages can
   * be added up. Not needed with the Next.js and Vue versions.
   */
  routes?: readonly string[];
};

type Pageview = (route?: string) => void;
let tracker: Pageview | undefined;

/** Counts page views and measures speed. Safe to call more than once. */
export function init(options: Options): void {
  if (tracker) return;
  const pageview = start(options);
  if (!pageview) return;

  // Single-page apps change the address without loading a new page.
  for (const method of ["pushState", "replaceState"] as const) {
    const original = history[method];
    history[method] = function (this: History, ...args: Parameters<History["pushState"]>) {
      original.apply(this, args);
      pageview();
    };
  }
  addEventListener("popstate", () => pageview());
  pageview();
}

/**
 * For router integrations: measures speed, and returns the function to call
 * after each navigation. Returns `undefined` on the server.
 */
export function start({ siteId, endpoint, routes = [] }: Options): Pageview | undefined {
  if (tracker || typeof window === "undefined") return tracker;

  const send = (data: Record<string, unknown>) => {
    // A plain string is sent as text/plain, so no CORS preflight is needed.
    navigator.sendBeacon(endpoint, JSON.stringify({ site: siteId, width: screen.width, ...data }));
  };

  let lastPath: string | undefined;
  tracker = (route) => {
    // Query strings are left out: they can hold personal data.
    const path = location.pathname;
    if (path === lastPath) return;
    const first = lastPath === undefined;
    lastPath = path;

    const query = new URLSearchParams(location.search);
    send({
      type: "pageview",
      path,
      route: route ?? matchRoute(path, routes),
      // Where the visit came from only matters for its first page.
      ...(first && {
        referrer: externalHost(document.referrer, location.hostname),
        source: query.get("utm_source") ?? undefined,
        medium: query.get("utm_medium") ?? undefined,
        campaign: query.get("utm_campaign") ?? undefined,
        content: query.get("utm_content") ?? undefined,
        term: query.get("utm_term") ?? undefined,
        notFound: loadedAsNotFound() || undefined,
      }),
    });
  };

  // Speed belongs to the page that was loaded, even after in-app navigation.
  const loadedPath = location.pathname;
  const vital = ({ name, value, id }: Metric) =>
    send({ type: "vital", path: loadedPath, name, value, id });
  for (const watch of [onCLS, onFCP, onINP, onLCP, onTTFB]) watch(vital);
  return tracker;
}

/** Whether the server answered this page load with 404. Not every browser tells. */
function loadedAsNotFound(): boolean {
  const [entry] = performance.getEntriesByType("navigation");
  return (entry as { responseStatus?: number } | undefined)?.responseStatus === 404;
}

/** The referring site's host name, or `undefined` for direct and internal visits. */
export function externalHost(referrer: string, ownHost: string): string | undefined {
  try {
    const { hostname } = new URL(referrer);
    return hostname && hostname !== ownHost ? hostname : undefined;
  } catch {
    return undefined;
  }
}
