# Optiq Analytics

Cookieless page views, traffic sources and web vitals, sent to your Optiq dashboard.

## Install

Until it is published to npm, install it from GitHub (this repository must be readable by you):

```bash
npm install github:MysticMetaphors/optiq-analytics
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

## Any other site with a bundler

```ts
import { init } from "optiq-analytics";

init({ siteId: "YOUR_SITE_ID", endpoint: "https://YOUR-OPTIQ-DOMAIN/api/collect" });
```

## What is sent

- Page path (never the query string) and screen width
- On the first page: the referring host name and `utm_source`, `utm_medium`, `utm_campaign`
- LCP, INP, CLS, FCP and TTFB, where the browser supports them

No cookies or browser storage are used. The server reads the IP address and user agent to count daily
visitors and group devices, and does not store either. Mention the tracking in your privacy notice.

Ad blockers and some browsers can block it, so counts will be lower than the real total.
