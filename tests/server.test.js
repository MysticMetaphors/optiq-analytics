import assert from "node:assert/strict";
import { test } from "node:test";

import { crawlerName, trackCrawler } from "../dist/server.js";

const options = { siteId: "site", endpoint: "https://optiq.test/api/collect/crawler", key: "k" };
const visit = (url, agent, method = "GET") => new Request(url, { method, headers: { "user-agent": agent } });

test("recognises crawlers and leaves people alone", () => {
  assert.equal(crawlerName("Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)"), "GPTBot");
  assert.equal(crawlerName("Mozilla/5.0 (compatible; bingbot/2.0)"), "bingbot");
  assert.equal(crawlerName("Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537.36"), undefined);
});

test("reports only crawler page visits, without query strings", async () => {
  const sent = [];
  globalThis.fetch = async (url, init) => { sent.push({ url, init }); throw new Error("offline"); };
  const bot = "ClaudeBot/1.0";

  assert.equal(trackCrawler(visit("https://a.test/x", "Chrome/140"), options), undefined);
  assert.equal(trackCrawler(visit("https://a.test/a.png", bot), options), undefined);
  assert.equal(trackCrawler(visit("https://a.test/x", bot, "POST"), options), undefined);
  assert.equal(trackCrawler(visit("https://a.test/x", bot), { ...options, key: undefined }), undefined);

  // A failed send must not break the website.
  await trackCrawler(visit("https://a.test/robots.txt?token=secret", bot), options);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].init.headers.authorization, "Bearer k");
  assert.deepEqual(JSON.parse(sent[0].init.body), { site: "site", bot: "ClaudeBot", path: "/robots.txt" });
});
