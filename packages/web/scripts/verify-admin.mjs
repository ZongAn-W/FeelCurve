import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import puppeteer from "puppeteer-core";

// Run after verify-e2e.mjs, with the same disposable local API and administrator.
function localOrigin(value) {
  const url = new URL(value);
  assert.ok(["http:", "https:"].includes(url.protocol) &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname), "Expected a loopback URL");
  return url.origin;
}
const base = localOrigin(process.env.VERIFY_BASE ?? "http://127.0.0.1:3410");
const api = process.env.VERIFY_API && localOrigin(process.env.VERIFY_API);
const { VERIFY_ADMIN_EMAIL: email, VERIFY_ADMIN_PASSWORD: password } = process.env;
assert.ok(email && password, "Set VERIFY_ADMIN_EMAIL and VERIFY_ADMIN_PASSWORD for the disposable database");
const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/chromium", "/usr/bin/google-chrome",
].find((file) => file && existsSync(file));
assert.ok(executablePath, "Set CHROME_PATH to a Chromium or Edge executable");

const browser = await puppeteer.launch({ headless: true, executablePath });
try {
  const context = await browser.createBrowserContext({ downloadBehavior: { policy: "deny" } });
  const page = await context.newPage();
  page.setDefaultTimeout(45_000);
  const desktop = { width: 1440, height: 960 };
  await page.setViewport(desktop);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    const { pathname } = new URL(response.url());
    if (pathname.startsWith("/api/admin/") && !response.ok()) errors.push(pathname + " " + response.status());
  });
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (["data:", "blob:", "about:"].includes(url.protocol)) return request.continue();
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    const login = request.method() === "POST" && url.pathname === "/api/auth/login";
    return local && (login || ["GET", "OPTIONS", "HEAD"].includes(request.method()))
      ? request.continue() : request.abort();
  });
  await page.evaluateOnNewDocument((origin) => {
    localStorage.setItem("fc-locale", "zh");
    if (!origin) return;
    const send = window.fetch.bind(window);
    window.fetch = (input, options) => {
      if (typeof input === "string") {
        const url = new URL(input, location.href);
        if (url.pathname.startsWith("/api/")) input = origin + url.pathname + url.search;
      }
      return send(input, options);
    };
  }, api);

  const visited = [];
  const visit = (path) => page.goto(base + path, { waitUntil: "domcontentloaded" });
  async function checkPage(selector = ".fc-kpi-value") {
    await page.waitForSelector("main " + selector);
    await page.waitForFunction(() => !document.querySelector("main .fc-skeleton"));
    await page.evaluate(() => document.fonts.ready);
    const path = new URL(page.url()).pathname;
    assert.ok(await page.$eval("main .fc-page-title", (el) => el.textContent.trim()), path);
    for (const viewport of [desktop, { width: 390, height: 844 }]) {
      await page.setViewport(viewport);
      await page.waitForFunction((width) => innerWidth === width, {}, viewport.width);
      const width = await page.evaluate(() => new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(document.documentElement.scrollWidth)));
      }));
      assert.ok(width <= viewport.width, path + " overflow at " + viewport.width + "px: " + width);
    }
    await page.setViewport(desktop);
    assert.deepEqual(errors, [], path);
    visited.push(path);
  }
  async function readReport(path, action) {
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.request().method() === "GET" && new URL(r.url()).pathname === "/api/admin/" + path),
      action(),
    ]);
    assert.equal(response.status(), 200, path);
    return response;
  }

  const deepLink = "/admin/usage?range=14d&source=web&slug=magnetic-button&effective=false";
  await visit(deepLink);
  await page.waitForSelector("#auth-email");
  assert.equal(new URL(page.url()).searchParams.get("next"), deepLink);
  await page.type("#auth-email", email);
  await page.type("#auth-password", password);
  await page.click('form button[type="submit"]');
  await checkPage(".fc-info-grid .value");
  assert.equal(page.url(), base + deepLink);
  const [raw, effective, excluded] = await page.$$eval("main .fc-info-grid .value", (cells) =>
    cells.slice(0, 3).map((cell) => Number(cell.textContent.replaceAll(",", ""))));
  assert.equal(effective, 0);
  assert.equal(raw, excluded);
  const usage = await readReport("usage", () =>
    page.select('.fc-usage-filters > .fc-filters select:has(option[value="false"])', "true"));
  const [copy] = (await usage.json()).rows;
  assert.ok(copy?.effective && copy.source === "web", "Run verify-e2e.mjs first to create an effective copy");

  for (const path of ["/admin", "/admin/growth", "/admin/effects/magnetic-button", "/admin/regions", "/admin/mcp"]) {
    await visit(path);
    await checkPage();
  }

  await visit("/admin/effects");
  await checkPage(".fc-table tbody tr");
  // A broad search can match the entire catalog, with no change to the API query.
  await page.type('main input[type="search"]', "a");
  await page.waitForFunction(() => new URLSearchParams(location.search).get("q") === "a");
  await page.waitForSelector("main .fc-page-actions button:enabled");
  const effects = await readReport("export/effects", () => page.click("main .fc-page-actions button"));
  assert.ok(Number(effects.headers()["x-export-count"]) > 0);
  await page.waitForSelector("main .fc-table tbody tr .fc-link");

  await visit("/admin/pages");
  await checkPage(".fc-table tbody tr");
  const search = 'main input[type="search"]';
  await page.type(search, "magnetic");
  await readReport("pages", () => page.keyboard.press("Enter"));
  const clear = "main .fc-toolbar button.fc-btn";
  await page.waitForSelector(clear);
  await readReport("pages", () => page.click(clear));
  await page.waitForFunction(() => !new URLSearchParams(location.search).has("q"));
  assert.equal(await page.$eval(search, (input) => input.value), "");

  const filters = { range: "14d", stackSource: "web", stackSlug: copy.slug, stack: copy.stack };
  await visit("/admin/users?" + new URLSearchParams(filters));
  await checkPage(".fc-mini-table tbody tr");
  const exportButton = "main .fc-toolbar button.fc-btn";
  const csv = await readReport("export/stacks", () => page.click(exportButton));
  const query = new URL(csv.url()).searchParams;
  assert.equal(query.get("range"), filters.range);
  assert.equal(query.get("source"), filters.stackSource);
  assert.equal(query.get("slug"), filters.stackSlug);
  assert.equal(query.get("stack"), filters.stack);
  // Stack CSV data consists only of enum keys and integers. Compare both counts row by row.
  const rows = (await csv.text()).trim().split(/\r?\n/).slice(1).map((line) => line.split(","));
  assert.ok(rows.length && rows.every(([source, stack]) => source === "web" && stack === copy.stack));
  const counts = await page.$$eval("main .fc-mini-table tbody tr", (items) => items.map((item) =>
    [...item.querySelectorAll("td.fc-num")].map((cell) => cell.textContent.replaceAll(",", ""))));
  assert.deepEqual(rows.map((row) => row.slice(4)), counts);

  await visit("/admin/settings");
  await checkPage(".fc-kv");
  assert.equal(await page.$eval("main h1", (el) => el.textContent), "系统设置");
  await page.click(".fc-lang-btn");
  await page.waitForFunction(() => document.querySelector("main h1")?.textContent === "Settings");
  await page.click(".fc-lang-btn");
  await page.waitForFunction(() => document.querySelector("main h1")?.textContent === "系统设置");
  assert.deepEqual(errors, []);
  assert.equal(new Set(visited).size, 10);
  console.log(JSON.stringify({ ok: true, visited, stackRows: rows.length, effects: Number(effects.headers()["x-export-count"]) }));
} finally {
  await browser.close();
}
