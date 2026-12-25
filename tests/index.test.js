import assert from "node:assert/strict";
import { test } from "node:test";

import { externalHost, init } from "../dist/index.js";

test("keeps only the host of an outside referrer", () => {
  assert.equal(externalHost("https://www.bing.com/search?q=secret", "a.test"), "www.bing.com");
  assert.equal(externalHost("https://a.test/x", "a.test"), undefined);
  assert.equal(externalHost("", "a.test"), undefined);
});

test("does nothing on the server", () => {
  init({ siteId: "x", endpoint: "https://optiq.test/api/collect" });
});

test("sends page views once per path, without query strings", async () => {
  const sent = [];
  const location = new URL("https://a.test/start?utm_source=news&utm_term=shoes&email=x@y.test");
  const go = (_state, _title, url) => { location.href = new URL(url, location).href; };
  Object.assign(globalThis, {
    window: globalThis,
    location,
    screen: { width: 390 },
    document: { referrer: "https://www.google.com/", visibilityState: "visible", addEventListener() {}, removeEventListener() {} },
    history: { pushState: go, replaceState: go },
    addEventListener() {},
  });
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { sendBeacon: (_url, body) => sent.push(JSON.parse(body)) },
  });

  performance.getEntriesByType = () => [{ responseStatus: 404 }];

  // A fresh copy, so the earlier call cannot have marked it as started.
  const fresh = await import("../dist/index.js?browser");
  fresh.init({ siteId: "site", endpoint: "https://optiq.test/api/collect" });
  history.pushState(null, "", "/next?token=abc");
  history.replaceState(null, "", "/next?token=def");

  const views = sent.filter((e) => e.type === "pageview");
  assert.deepEqual(views.map((e) => e.path), ["/start", "/next"]);
  assert.equal(views[0].source, "news");
  assert.equal(views[0].term, "shoes");
  assert.equal(views[0].notFound, true);
  assert.equal(views[1].notFound, undefined);
  assert.equal(views[0].referrer, "www.google.com");
  assert.equal(views[1].referrer, undefined);
  assert.ok(!JSON.stringify(sent).includes("x@y.test"));
});
