import assert from "node:assert/strict";
import test from "node:test";
import { previewConfigFrom, previewFitsBudget, previewSlots, PreviewSlots } from "../lib/user-preview";
import { effectExecution } from "../lib/effect-runtime";
import { featuredDemoSource } from "../lib/featured-preview";
import { packageAssetUrl } from "../lib/package-assets";
import { POST } from "../app/api/revalidate/route";

test("published code source selects the rendering path", () => {
  assert.equal(effectExecution("official", "legacy-package-id"), "official");
  assert.equal(effectExecution("official", null), "official");
  assert.equal(effectExecution(undefined, "legacy-package-id"), "official");
  assert.equal(effectExecution("user", "package-id"), "sandbox");
  assert.equal(effectExecution("user", null), "none");
});

test("homepage keeps official previews static and sandboxes only user packages", () => {
  assert.equal(featuredDemoSource("official", "legacy-package-id", true), "static");
  assert.equal(featuredDemoSource("official", "legacy-package-id", false), "official");
  assert.equal(featuredDemoSource(undefined, "legacy-package-id", true), "static");
  assert.equal(featuredDemoSource("user", "package-id", true), "sandbox");
  assert.equal(featuredDemoSource("user", null, true), "none");
});

test("user preview budgets and concurrency limits are configurable", () => {
  assert.deepEqual(previewConfigFrom({}), { maxFrames: 2, budgetBytes: 900_000 });
  assert.deepEqual(
    previewConfigFrom({
      NEXT_PUBLIC_USER_PREVIEW_MAX_FRAMES: "1",
      NEXT_PUBLIC_USER_PREVIEW_BUDGET_BYTES: "250000",
    }),
    { maxFrames: 1, budgetBytes: 250_000 },
  );
  assert.deepEqual(
    previewConfigFrom({
      NEXT_PUBLIC_USER_PREVIEW_MAX_FRAMES: "0",
      NEXT_PUBLIC_USER_PREVIEW_BUDGET_BYTES: "not-a-number",
    }),
    { maxFrames: 2, budgetBytes: 900_000 },
  );
  assert.equal(previewFitsBudget({ jsBytes: 200_000, cssBytes: 50_000 }, 250_000), true);
  assert.equal(previewFitsBudget({ jsBytes: 200_001, cssBytes: 50_000 }, 250_000), false);
  assert.equal(previewFitsBudget({}, 0), true);

  const slots = new PreviewSlots(2);
  const releaseFirst = slots.tryAcquire();
  const releaseSecond = slots.tryAcquire();
  assert.ok(releaseFirst && releaseSecond);
  assert.equal(slots.tryAcquire(), null);
  assert.equal(slots.count, 2);
  releaseFirst();
  releaseFirst();
  assert.equal(slots.count, 1);
  const releaseThird = slots.tryAcquire();
  assert.ok(releaseThird);
  assert.equal(slots.tryAcquire(), null);
  releaseSecond();
  releaseThird();
  assert.equal(slots.count, 0);
  assert.equal(previewSlots.count, 0);
});

test("the internal revalidation endpoint stays closed without its configured secret", async () => {
  const previous = process.env.REVALIDATE_SECRET;
  try {
    delete process.env.REVALIDATE_SECRET;
    const request = (authorization?: string, body = "{}") =>
      new Request("http://localhost/api/revalidate", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(authorization ? { authorization } : {}),
        },
        body,
      });
    assert.equal((await POST(request())).status, 401);
    process.env.REVALIDATE_SECRET = "local-test-only-secret";
    assert.equal((await POST(request("Bearer wrong"))).status, 401);
    assert.equal((await POST(request("Bearer local-test-only-secret", "not-json"))).status, 400);
    const accepted = await POST(request("Bearer local-test-only-secret", '{"tags":[]}'));
    assert.equal(accepted.status, 200);
    assert.deepEqual(await accepted.json(), { revalidated: true });
  } finally {
    if (previous === undefined) delete process.env.REVALIDATE_SECRET;
    else process.env.REVALIDATE_SECRET = previous;
  }
});

test("public package assets use immutable names and an optional static base", () => {
  const digest = "a".repeat(64);
  assert.equal(packageAssetUrl(digest + ".js"), "/api/effects/catalog/assets/" + digest + ".js");
  assert.equal(
    packageAssetUrl(digest + ".css", "https://cdn.example.test/packages/"),
    "https://cdn.example.test/packages/" + digest + ".css",
  );
  assert.throws(() => packageAssetUrl("../secret.js"), /INVALID_PACKAGE_ASSET_NAME/);
  assert.throws(() => packageAssetUrl(digest + ".html"), /INVALID_PACKAGE_ASSET_NAME/);
});
