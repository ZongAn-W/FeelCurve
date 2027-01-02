// Browser acceptance for the split official/user rendering paths. Uses only a
// seeded, disposable local API and catalog directory.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const base = process.env.VERIFY_BASE;
const api = process.env.VERIFY_API;
const dir = process.env.VERIFY_CATALOG_TEMP;
for (const url of [base, api]) assert.match(url ?? "", /^http:\/\/127\.0\.0\.1:\d+$/);
assert.ok(dir && process.env.VERIFY_DISPOSABLE === "1");
const creds = JSON.parse(readFileSync(join(dir, "account.json"), "utf8"));
const browser = await puppeteer.launch({
  protocolTimeout: 30000,
  executablePath:
    process.env.CHROME_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
const context = await browser.createBrowserContext();
const adminPage = await context.newPage();
adminPage.setDefaultTimeout(30000);
try {
  await adminPage.setViewport({ width: 1440, height: 920 });
  await adminPage.goto(base + "/admin/catalog", { waitUntil: "domcontentloaded" });
  await adminPage.waitForSelector("#auth-email");
  await adminPage.type("#auth-email", creds.email);
  await adminPage.type("#auth-password", creds.password);
  await adminPage.click('form button[type="submit"]');
  await adminPage.waitForSelector(".cm-name");
  const fetchApi = (path, body, method = "POST") =>
    adminPage.evaluate(
      async (url, body, method) => {
        const res = await fetch(url, {
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          method: body ? method : "GET",
          body: body ? JSON.stringify(body) : undefined,
        });
        const text = await res.text();
        if (!res.ok) throw Error(res.status + " " + text.slice(0, 200));
        return res.headers.get("content-type").includes("json") ? JSON.parse(text) : text;
      },
      api + "/api/admin/" + path,
      body,
      method,
    );

  // verify-catalog hides its uploaded example at the end. Re-publish its last
  // published version so the user-package path can be exercised again.
  const userSlug = "sliding-switch";
  let row = await fetchApi("catalog/" + userSlug);
  assert.ok(row.content.packageId, "expected a user-package record after verify-catalog");
  if (row.status !== "live") {
    const version = [...row.history].reverse().find((entry) => entry.action === "publish");
    assert.ok(version, "expected a published history version");
    await fetchApi("catalog/versions", {
      action: "rollback",
      items: [{ slug: userSlug, revision: row.revision }],
      version: version.id,
    });
    row = await fetchApi("catalog/" + userSlug);
    await fetchApi("catalog/versions", {
      action: "publish",
      items: [{ slug: userSlug, revision: row.revision }],
    });
  }
  assert.equal((await fetchApi("catalog/" + userSlug)).status, "live");

  const watch = (page) => {
    const responses = [];
    page.on("response", (res) => {
      const url = res.url();
      if (
        url.includes("/demo-runtime/") ||
        url.includes("/api/effects/catalog/assets/") ||
        url.includes("/package/")
      )
        responses.push({
          url,
          status: res.status(),
          fromCache: res.fromCache(),
          type: res.request().resourceType(),
        });
    });
    return {
      reset: () => {
        responses.length = 0;
      },
      summary: () => {
        const runtime = responses.filter((res) => res.url.includes("/demo-runtime/"));
        const assets = responses.filter((res) => res.url.includes("/api/effects/catalog/assets/"));
        const packages = responses.filter((res) => res.url.includes("/package/"));
        return {
          runtime: {
            total: runtime.length,
            cached: runtime.filter((res) => res.fromCache).length,
            network: runtime.filter((res) => !res.fromCache).length,
            requests: runtime.map((res) => ({ file: res.url.split("/").pop(), ...res })),
          },
          assets: {
            total: assets.length,
            cached: assets.filter((res) => res.fromCache).length,
            network: assets.filter((res) => !res.fromCache).length,
            requests: assets.map((res) => ({ file: res.url.split("/").pop(), ...res })),
          },
          packages: {
            total: packages.length,
            partDemo: packages.filter((res) => res.url.includes("part=demo")).length,
          },
          demoRuntime: runtime.filter((res) => res.url.endsWith("/react.js")).length,
        };
      },
    };
  };

  const toggleOfficial = async (page) => {
    const selector = '[data-effect-preview="spring-checkbox"] [role="checkbox"]';
    await page.waitForFunction((s) => document.querySelector(s), {}, selector);
    const deadline = Date.now() + 10000;
    while (Date.now() < deadline) {
      const present = await page.evaluate((s) => Boolean(document.querySelector(s)), selector);
      if (!present) continue;
      await page.evaluate((s) => document.querySelector(s)?.click(), selector);
      try {
        await page.waitForFunction(
          (s) => document.querySelector(s)?.getAttribute("aria-checked") === "true",
          { timeout: 200, polling: 10 },
          selector,
        );
        return page.evaluate(() => performance.now());
      } catch {}
      await sleep(25);
    }
    throw Error("spring-checkbox did not respond to a click");
  };

  const officialContext = await browser.createBrowserContext();
  const officialPage = await officialContext.newPage();
  await (await officialPage.createCDPSession()).send("Network.clearBrowserCache");
  officialPage.setDefaultTimeout(30000);
  await officialPage.setViewport({ width: 1440, height: 920 });
  const officialWatch = watch(officialPage);
  await officialPage.goto(base + "/effects/spring-checkbox", { waitUntil: "domcontentloaded" });
  const officialInteractiveMs = await toggleOfficial(officialPage);
  const officialFirst = officialWatch.summary();
  assert.equal(await officialPage.$$eval("iframe", (nodes) => nodes.length), 0);
  assert.equal(officialPage.frames().length, 1);
  assert.equal(officialFirst.demoRuntime, 0);
  assert.equal(officialFirst.packages.partDemo, 0);
  assert.equal(officialFirst.assets.total, 0);
  await officialPage.goto("about:blank");
  officialWatch.reset();
  await officialPage.goto(base + "/effects/spring-checkbox", { waitUntil: "domcontentloaded" });
  const officialWarmMs = await toggleOfficial(officialPage);
  const officialWarm = officialWatch.summary();
  assert.equal(await officialPage.$$eval("iframe", (nodes) => nodes.length), 0);
  assert.equal(officialWarm.demoRuntime, 0);
  assert.equal(officialWarm.packages.partDemo, 0);
  assert.equal(officialWarm.assets.total, 0);
  await officialContext.close();

  const libraryContext = await browser.createBrowserContext();
  const libraryPage = await libraryContext.newPage();
  await (await libraryPage.createCDPSession()).send("Network.clearBrowserCache");
  libraryPage.setDefaultTimeout(30000);
  await libraryPage.setViewport({ width: 1440, height: 920 });
  await libraryPage.goto(base + "/effects", { waitUntil: "domcontentloaded" });
  await libraryPage.waitForFunction(() => {
    const el = document.querySelector("[data-effect-preview]");
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top < innerHeight;
  });
  const libraryFirstPreviewMs = await libraryPage.evaluate(() => performance.now());
  const libraryIframes = await libraryPage.$$eval("iframe", (nodes) => nodes.length);
  await libraryContext.close();

  // A separate browser process starts with an empty HTTP cache, so the first
  // user-package open is a true network fetch and the second is a cache hit.
  const coldBrowser = await puppeteer.launch({
    protocolTimeout: 30000,
    executablePath:
      process.env.CHROME_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  });
  const userContext = await coldBrowser.createBrowserContext();
  const userPage = await userContext.newPage();
  await (await userPage.createCDPSession()).send("Network.clearBrowserCache");
  userPage.setDefaultTimeout(30000);
  await userPage.setViewport({ width: 1440, height: 920 });
  const userWatch = watch(userPage);
  const toggleUser = async () => {
    const iframe = await userPage.waitForSelector('iframe[title="' + userSlug + '"]');
    assert.equal(
      await iframe.evaluate((el) => el.getAttribute("sandbox")?.includes("allow-same-origin") ?? false),
      false,
    );
    const frame = await iframe.contentFrame();
    await frame.waitForSelector('[role="switch"]', { visible: true });
    const deadline = Date.now() + 10000;
    while (Date.now() < deadline) {
      const present = await frame.evaluate(() => Boolean(document.querySelector('[role="switch"]')));
      if (!present) continue;
      await frame.evaluate(() => document.querySelector('[role="switch"]')?.click());
      try {
        await frame.waitForFunction(
          () => document.querySelector('[role="switch"]')?.getAttribute("aria-checked") === "true",
          { timeout: 200, polling: 10 },
        );
        return userPage.evaluate(() => performance.now());
      } catch {}
      await sleep(25);
    }
    throw Error("user switch did not respond to a click");
  };
  await userPage.goto(base + "/effects/" + userSlug, { waitUntil: "domcontentloaded" });
  const userInteractiveMs = await toggleUser();
  const userFirst = userWatch.summary();
  const userIframesFirst = await userPage.$$eval("iframe", (nodes) => nodes.length);
  assert.equal(userIframesFirst, 1);
  assert.equal(userFirst.packages.partDemo, 0);
  assert.ok(userFirst.runtime.total > 0);
  assert.ok(userFirst.assets.total > 0);
  await userPage.goto("about:blank");
  userWatch.reset();
  await userPage.goto(base + "/effects/" + userSlug, { waitUntil: "domcontentloaded" });
  const userWarmInteractiveMs = await toggleUser();
  const userWarm = userWatch.summary();
  assert.equal(await userPage.$$eval("iframe", (nodes) => nodes.length), 1);
  assert.equal(userWarm.packages.partDemo, 0);
  assert.ok(userWarm.runtime.total > 0 && userWarm.runtime.cached === userWarm.runtime.total);
  assert.ok(userWarm.assets.total > 0 && userWarm.assets.cached === userWarm.assets.total);
  assert.equal(userWarm.runtime.network, 0);
  assert.equal(userWarm.assets.network, 0);
  await userContext.close();
  await coldBrowser.close();

  // Leave the disposable catalog in its initial hidden state.
  row = await fetchApi("catalog/" + userSlug);
  await fetchApi("catalog/versions", {
    action: "hide",
    items: [{ slug: userSlug, revision: row.revision }],
  });

  const measurements = {
    official: {
      coldBrowserInteractiveMs: Math.round(officialInteractiveMs),
      warmBrowserInteractiveMs: Math.round(officialWarmMs),
      first: officialFirst,
      warm: officialWarm,
    },
    library: { firstPreviewMs: Math.round(libraryFirstPreviewMs), iframes: libraryIframes },
    user: {
      firstInteractiveMs: Math.round(userInteractiveMs),
      warmInteractiveMs: Math.round(userWarmInteractiveMs),
      first: userFirst,
      warm: userWarm,
      iframesFirst: userIframesFirst,
      iframesWarm: 1,
    },
  };
  console.log(JSON.stringify(measurements, null, 2));
} finally {
  await browser.close();
}
