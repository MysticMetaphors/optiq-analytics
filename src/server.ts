// For server code, such as a Next.js proxy. AI crawlers do not run JavaScript,
// so the browser script never sees them.

/** Names as they appear in the user agent. Optiq ignores names it does not know. */
export const CRAWLERS = [
  "OAI-SearchBot", "OAI-AdsBot", "ChatGPT-User", "GPTBot",
  "Claude-SearchBot", "Claude-User", "ClaudeBot",
  "PerplexityBot", "Perplexity-User",
  "meta-externalagent", "meta-externalfetcher", "meta-webindexer",
  "Amazonbot", "Amzn-SearchBot", "Amzn-User",
  "MistralAI-User", "MistralAI-Index", "MistralAI-Training",
  "DuckAssistBot", "CCBot", "Bytespider",
  "Googlebot", "bingbot", "Applebot",
] as const;

export type Crawler = (typeof CRAWLERS)[number];

export function crawlerName(userAgent: string): Crawler | undefined {
  const agent = userAgent.toLowerCase();
  return CRAWLERS.find((name) => agent.includes(name.toLowerCase()));
}

export type CrawlerOptions = {
  siteId: string;
  /** For example https://your-optiq.app/api/collect/crawler */
  endpoint: string;
  /** Secret, from the website's Traffic tab. Keep it on the server. */
  key: string | undefined;
};

/** Build files, images, fonts and media are not pages a report should list. */
const ASSET = /^\/_next\/|\.(css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|mp4|webm|mp3)$/i;

/**
 * Reports a visit by a known crawler. Returns `undefined` for everyone else,
 * or a promise to hand to `waitUntil` so the page is not delayed. It never
 * rejects.
 */
export function trackCrawler(
  request: { method: string; url: string; headers: { get(name: string): string | null } },
  { siteId, endpoint, key }: CrawlerOptions,
): Promise<void> | undefined {
  const bot = crawlerName(request.headers.get("user-agent") ?? "");
  if (!bot || !key || (request.method !== "GET" && request.method !== "HEAD")) return;
  const { pathname } = new URL(request.url);
  if (ASSET.test(pathname)) return;

  return fetch(endpoint, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ site: siteId, bot, path: pathname }),
    signal: AbortSignal.timeout(3000),
  }).then(
    () => undefined,
    () => undefined,
  );
}
