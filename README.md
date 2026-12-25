# Optiq Analytics

Cookieless page views, traffic sources and web vitals, sent to your Optiq dashboard.

The Traffic tab of your website in Optiq shows these snippets with your values filled in.

## Install

```bash
npm install optiq-analytics
```

Plain HTML sites can skip this and use the [script tag](#plain-html).

### Next.js

Dynamic routes such as `/blog/[slug]` are detected by themselves.

```tsx
// app/layout.tsx (or pages/_app.tsx)
import { OptiqAnalytics } from "optiq-analytics/next";

<OptiqAnalytics siteId="YOUR_SITE_ID" endpoint="https://YOUR-OPTIQ-DOMAIN/api/collect" />
```

To count 404 pages, the component must also be on your not-found page. A root `app/not-found.tsx`
only uses the root layout, so add it there if your component is in a nested one.

### Vue and Nuxt

Dynamic routes are detected by themselves. Needs vue-router 4 or later with web history.

```ts
// Vue: where the router is created
import { trackRouter } from "optiq-analytics/vue";

trackRouter(router, { siteId: "YOUR_SITE_ID", endpoint: "https://YOUR-OPTIQ-DOMAIN/api/collect" });
```

```ts
// Nuxt: plugins/optiq.client.ts
import { trackRouter } from "optiq-analytics/vue";

export default defineNuxtPlugin(() => {
  trackRouter(useRouter(), { siteId: "YOUR_SITE_ID", endpoint: "https://YOUR-OPTIQ-DOMAIN/api/collect" });
});
```

### React

```tsx
import { OptiqAnalytics } from "optiq-analytics/react";

<OptiqAnalytics
  siteId="YOUR_SITE_ID"
  endpoint="https://YOUR-OPTIQ-DOMAIN/api/collect"
  routes={["/blog/:slug"]}
/>
```

### Any other site with a bundler

```ts
import { init } from "optiq-analytics";

init({
  siteId: "YOUR_SITE_ID",
  endpoint: "https://YOUR-OPTIQ-DOMAIN/api/collect",
  routes: ["/blog/:slug"],
});
```

### Plain HTML

```html
<script
  defer
  src="https://unpkg.com/optiq-analytics@0.4.0/dist/script.js"
  data-site="YOUR_SITE_ID"
  data-endpoint="https://YOUR-OPTIQ-DOMAIN/api/collect"
  data-routes="/blog/:slug, /products/:id"
></script>
```

### Routes

`routes` is optional. It lists addresses with a changing part, so Optiq can add up all pages of one
kind. Write `:name` or `[name]` for one part and `*` for everything after it. The first match wins,
so put `/blog/archive` before `/blog/:slug`. Without it, Optiq still groups numbers and long IDs.

## AI and search crawlers

Crawlers do not run JavaScript, so they are counted on your server. Copy the key from the website's
Traffic tab into an environment variable named `OPTIQ_CRAWLER_KEY`. Do not expose it to the browser.

```ts
// proxy.ts (middleware.ts before Next.js 16)
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { trackCrawler } from "optiq-analytics/server";

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const sent = trackCrawler(request, {
    siteId: "YOUR_SITE_ID",
    endpoint: "https://YOUR-OPTIQ-DOMAIN/api/collect/crawler",
    key: process.env.OPTIQ_CRAWLER_KEY,
  });
  if (sent) event.waitUntil(sent);
  return NextResponse.next();
}
```

If you already have a proxy, add the two tracking lines to it. Its `matcher` must include the pages
you want counted. Crawlers are recognised by their user agent, which anyone can fake.

## What is sent

- Page path (never the query string), its route such as `/blog/[slug]`, and screen width
- On the first page: the referring host name and `utm_source`, `utm_medium`,
  `utm_campaign`, `utm_content` and `utm_term`, and whether the page answered with 404
- LCP, INP, CLS, FCP and TTFB, where the browser supports them
- From the server, for known crawlers only: the crawler name and page path

No cookies or browser storage are used. The server reads the IP address and user agent to count daily
visitors and group devices, and does not store either. Mention the tracking in your privacy notice.

Ad blockers and some browsers can block it, so counts will be lower than the real total.
