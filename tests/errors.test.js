import assert from "node:assert/strict";
import { test } from "node:test";

import { describeError, scrub } from "../dist/errors.js";

test("removes query strings and emails", () => {
  assert.equal(
    scrub("Failed https://a.test/x?token=1#y for von@a.test (http://b.test/z?q=2)"),
    "Failed https://a.test/x for [email] (http://b.test/z)",
  );
});

test("describes errors and skips noise", () => {
  const error = new TypeError("x is not a function");
  error.stack = "TypeError: x\n    at go (https://a.test/app.js?v=2:10:5)";
  assert.deepEqual(describeError(error), { message: "TypeError: x is not a function", detail: "https://a.test/app.js" });
  assert.equal(describeError("boom")?.message, "boom");
  assert.equal(describeError({ user: "secret" }), undefined);
  assert.equal(describeError(undefined, "Script error."), undefined);
  assert.equal(describeError(undefined, "x", "chrome-extension://abc/a.js:1:1"), undefined);
});
