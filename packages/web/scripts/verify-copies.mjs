import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

// Run against a local production build and a disposable API database only.
const base = process.env.VERIFY_BASE ?? "http://127.0.0.1:3410";
const local = (url) => ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
assert.ok(local(base));
const executablePath = [process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/chromium", "/usr/bin/google-chrome",
].find((file) => file && existsSync(file));
const browser = await puppeteer.launch({ headless: true, executablePath });
const out = process.env.VERIFY_OUT;
if (out) mkdirSync(out, { recursive: true });
const page = await browser.newPage();
const errors = [];
const posts = [];
const reads = [];
let mode = "live";
const detail = "/effects/magnetic-button";
const count = "[data-copy-count]";
const copy = "[data-copy-status]";
const panel = "header:has([role=tablist]) " + copy;
const card = "[data-effect-card=magnetic-button]";
page.setDefaultTimeout(10000);
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (msg) => { if (/hydration|hydrating/i.test(msg.text())) errors.push(msg.text()); });
await page.setRequestInterception(true);
page.on("request", async (req) => {
  const url = req.url();
  if (url.startsWith("http") && !local(url)) return req.abort();
  if (!url.endsWith("/copies") || req.method() === "OPTIONS") return req.continue();
  const write = req.method() === "POST";
  if (write) posts.push({ body: JSON.parse(req.postData()), headers: req.headers() });
  else reads.push(url);
  if (mode === "offline") return req.abort();
  if (mode === "live") return req.continue();
  const batch = url.endsWith("/effects/copies");
  const value = mode === "zero" ? 0 : 12866;
  if (mode === "race" && !write) await delay(800);
  return req.respond({ status: 200, contentType: "application/json",
    headers: { "access-control-allow-origin": base },
    body: JSON.stringify(batch ? { counts: { "magnetic-button": value } } :
      { slug: "magnetic-button", count: mode === "race" && !write ? 1 : value }),
  });
});
async function visit(path, selector) {
  await page.goto(base + path, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(selector);
  await page.waitForFunction(() => document.querySelector("[data-reaction]")?.disabled !== true);
  await page.evaluate(() => document.fonts.ready);
}
async function copied(selector) {
  await page.click(selector);
  await page.waitForSelector(selector + '[data-copy-status="copied"]');
}
async function expectCount(n) {
  await page.waitForSelector('[data-copy-count="' + n + '"]');
}
async function checkLayout(name) {
  assert.ok(await page.evaluate(() => {
    if (document.documentElement.scrollWidth > innerWidth) return false;
    return [...document.querySelectorAll("[data-copy-count]")].every((node) => {
      const rect = node.getBoundingClientRect();
      return node.title === node.getAttribute("aria-label") && rect.width > 0 && rect.right <= innerWidth &&
        getComputedStyle(node.parentElement).opacity === "1" && !node.closest("a,button");
    });
  }), name);
  if (out) await page.screenshot({ path: out + "/" + name + ".png" });
}
try {
  await browser.defaultBrowserContext().overridePermissions(base, ["clipboard-read", "clipboard-write"]);
  await page.evaluateOnNewDocument(() => {
    window.events = [];
    window.umami = { track: (name, data) => window.events.push({ name, data }) };
  });
  await page.setViewport({ width: 1440, height: 1000 });
  await visit("/effects", card);
  await page.waitForFunction(() => performance.getEntriesByType("resource").some((r) => r.name.endsWith("/copies")));
  assert.equal(reads.length, 1);
  await page.select("#effects select", "copies");
  await page.waitForFunction(() => location.search.includes("sort=copies"));
  await page.goBack();
  await page.waitForFunction(() => document.querySelector("#effects select").value === "recommended");
  await page.goForward();
  await page.waitForFunction(() => document.querySelector("#effects select").value === "copies");
  const initial = await page.$eval(card, (el) => Number(el.querySelector("[data-copy-count]")?.dataset.copyCount ?? 0));
  await page.click("[data-effect-link=magnetic-button]");
  await page.waitForSelector("[data-reaction=like]:enabled");
  await page.click('[role=tab][id$="-tab-source"]');
  await copied(panel);
  await page.click("[data-share-status]");
  await page.waitForSelector("[data-share-status=shared]");
  await page.click('[role=tab][id$="-tab-prompt"]');
  await page.click("header button[title*='30']");
  assert.equal(posts.length, 0);
  assert.equal(await page.evaluate(() => window.events.length), 0);
  await copied(copy);
  assert.ok(await page.evaluate(async () => (await navigator.clipboard.readText()).length > 400));
  await copied(panel);
  await expectCount(initial + 1);
  assert.equal(posts.length, 1);
  await page.focus("input[type=range]");
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector(panel + '[data-copy-status="idle"]');
  await copied(panel);
  await expectCount(initial + 2);
  assert.equal(posts.length, 2);
  assert.deepEqual(await page.evaluate(() => window.events.map((e) => e.data.surface)), ["effect_desktop", "prompt_panel"]);
  await page.goBack();
  await page.waitForSelector(card + ' [data-copy-count="' + (initial + 2) + '"]');
  await page.reload({ waitUntil: "domcontentloaded" });
  await expectCount(initial + 2);
  assert.ok(page.url().includes("sort=copies"));
  console.log("PASS real clipboard, exclusions, duplicate, tuning, navigation, refresh and batch");

  await visit(detail + "?stack=vue&variant=retrofit&lang=en", "[data-retrofit-source]");
  await page.type("[data-retrofit-source]", "private-input-marker");
  await copied(panel);
  await expectCount(initial + 3);
  assert.equal(posts.at(-1).body.variant, "retrofit");
  assert.equal(posts.at(-1).body.stack, "vue");
  for (const { body, headers } of posts) {
    assert.deepEqual(Object.keys(body).sort(), ["lang", "requestId", "stack", "variant"]);
    assert.ok(!headers.referer && !headers.cookie && !JSON.stringify(body).includes("private-input-marker"));
  }
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => { throw Error(); } } });
    document.execCommand = () => false;
  });
  await page.click(copy);
  await page.waitForSelector("[data-copy-status=failed]");
  assert.equal(posts.length, 3);

  const api = new URL(reads[0]).origin;
  assert.ok(local(api));
  await page.evaluate(async (origin) => {
    const account = { email: crypto.randomUUID() + "@example.com", password: crypto.randomUUID() };
    for (const action of ["register", "logout", "login"]) {
      const result = await fetch(origin + "/api/auth/" + action, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "logout" ? {} : account),
      });
      if (!result.ok) throw Error(action + " failed: " + result.status);
    }
  }, api);
  await visit(detail, "[data-reaction=like]:enabled");
  for (const kind of ["favorite", "like"]) {
    const button = "[data-reaction=" + kind + "]";
    await page.click(button);
    await page.waitForSelector(button + '[aria-pressed="true"]:enabled');
  }
  await copied(copy);
  await expectCount(initial + 4);
  assert.ok(!posts.at(-1).headers.cookie);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector('[data-reaction=favorite][aria-pressed="true"]');
  await page.waitForSelector('[data-reaction=like][aria-pressed="true"]');
  console.log("PASS local registration, login, authenticated copy, favorite and like");
  mode = "offline";
  await visit(detail, copy);
  await copied(copy);
  await delay(200);
  assert.equal(await page.$(count), null);
  await visit("/effects?sort=copies", card);
  assert.equal(await page.$eval("[data-effect-card]", (el) => el.dataset.effectCard), "magnetic-button");
  mode = "zero";
  await visit("/effects", card);
  await delay(200);
  assert.equal(await page.$(count), null);
  mode = "race";
  await visit(detail, copy);
  await copied(copy);
  await expectCount(12866);
  await delay(900);
  await expectCount(12866);
  console.log("PASS privacy, failure, zero, and out-of-order responses");
  mode = "layout";
  await visit("/?hero-record=1", copy);
  await copied(copy);
  assert.equal(await page.evaluate(() => window.events.at(-1).data.surface), "hero");
  for (const mobile of [false, true]) {
    await page.setViewport(mobile ? { width: 390, height: 844, isMobile: true, hasTouch: true } : { width: 1440, height: 1000 });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: mobile ? "reduce" : "no-preference" }]);
    for (const locale of ["zh", "en"]) for (const theme of ["dark", "light"]) {
      await page.evaluate((l, t) => { localStorage.setItem("fc-locale", l); localStorage.setItem("fc-theme", t); }, locale, theme);
      const suffix = [mobile ? "phone" : "desktop", locale, theme].join("-");
      await visit("/effects?sort=copies", card + " " + count);
      await checkLayout("library-" + suffix);
      await visit(detail, count);
      await checkLayout("detail-" + suffix);
      if (mobile) {
        await copied("div[aria-label] > [data-copy-status]");
        assert.equal(await page.evaluate(() => window.events.at(-1).data.surface), "effect_mobile");
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log("PASS hero, bottom button, desktop and 390x844, both themes and locales");
} finally {
  await browser.close();
}
