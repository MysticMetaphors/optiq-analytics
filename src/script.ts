// The script-tag version, bundled into one file for sites without a build step.
import { init } from "./index.js";

const { site, endpoint, routes } = (document.currentScript as HTMLScriptElement).dataset;
if (site && endpoint) {
  init({
    siteId: site,
    endpoint,
    routes: routes?.split(",").map((route) => route.trim()).filter(Boolean),
  });
} else {
  console.warn("Optiq Analytics needs data-site and data-endpoint.");
}
