# Optiq Analytics

Cookieless page views, traffic sources and web vitals, sent to your Optiq dashboard.

## Install

```bash
npm install optiq-analytics
```

## Next.js or React

```tsx
// app/layout.tsx
import { OptiqAnalytics } from "optiq-analytics/react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <OptiqAnalytics siteId="YOUR_SITE_ID" endpoint="https://YOUR-OPTIQ-DOMAIN/api/collect" />
      </body>
    </html>
  );
}
```

The Traffic tab of your website in Optiq shows the snippet with your values filled in.

To count 404 pages, the component must also be on your not-found page. In Next.js, a root
`app/not-found.tsx` only uses the root layout, so add it there if your component is in a nested one.

## Any other site with a bundler

```ts
import { init } from "optiq-analytics";

init({ siteId: "YOUR_SITE_ID", endpoint: "https://YOUR-OPTIQ-DOMAIN/api/collect" });
```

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

- Page path (never the query string) and screen width
- On the first page: the referring host name and `utm_source`, `utm_medium`,
  `utm_campaign`, `utm_content` and `utm_term`, and whether the page answered with 404
- LCP, INP, CLS, FCP and TTFB, where the browser supports them
- From the server, for known crawlers only: the crawler name and page path

No cookies or browser storage are used. The server reads the IP address and user agent to count daily
visitors and group devices, and does not store either. Mention the tracking in your privacy notice.

Ad blockers and some browsers can block it, so counts will be lower than the real total.
