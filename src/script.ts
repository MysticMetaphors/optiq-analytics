// The script-tag version, bundled into one file for sites without a build step.
import { init, track } from "./index.js";

// For pages that record events from their own scripts: optiq.track("signup").
(window as unknown as { optiq: unknown }).optiq = { track };

const { site, endpoint, routes, errors } = (document.currentScript as HTMLScriptElement).dataset;
if (site && endpoint) {
  init({
    siteId: site,
    endpoint,
    routes: routes?.split(",").map((route) => route.trim()).filter(Boolean),
    errors: errors !== "off",
  });
} else {
  console.warn("Optiq Analytics needs data-site and data-endpoint.");
}
