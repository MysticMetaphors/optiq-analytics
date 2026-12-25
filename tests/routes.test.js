import assert from "node:assert/strict";
import { test } from "node:test";

import { matchRoute, normalizePattern, routeFromParams } from "../dist/routes.js";

test("writes every router's patterns the same way", () => {
  assert.equal(normalizePattern("/blog/:slug"), "/blog/[slug]");
  assert.equal(normalizePattern("/users/:id(\\d+)/edit"), "/users/[id]/edit");
  assert.equal(normalizePattern("/:pathMatch(.*)*"), "/[...pathMatch]");
  assert.equal(normalizePattern("/shop/[id]"), "/shop/[id]");
  assert.equal(normalizePattern("/docs/*"), "/docs/[...rest]");
});

test("matches listed patterns, first one first", () => {
  const routes = ["/blog/archive", "/blog/:slug", "/docs/*"];
  assert.equal(matchRoute("/blog/archive", routes), "/blog/archive");
  assert.equal(matchRoute("/blog/hello/", routes), "/blog/[slug]");
  assert.equal(matchRoute("/docs/a/b", routes), "/docs/[...rest]");
  assert.equal(matchRoute("/blog/a/b", routes), undefined);
  assert.equal(matchRoute("/about", routes), undefined);
});

test("finds the route from a router's parameters", () => {
  assert.equal(routeFromParams("/letters/6cbb", { id: "6cbb" }), "/letters/[id]");
  assert.equal(routeFromParams("/letters/letters", { id: "letters" }), "/letters/[id]");
  assert.equal(routeFromParams("/en/docs/a/b", { lang: "en", path: ["a", "b"] }), "/[lang]/docs/[...path]");
  assert.equal(routeFromParams("/p/caf%C3%A9", { slug: "caf%C3%A9" }), "/p/[slug]");
  assert.equal(routeFromParams("/about", {}), undefined);
});
