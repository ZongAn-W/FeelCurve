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
// Remap the public API inside this test browser only.
if (process.env.VERIFY_API) {
  const api = new URL(process.env.VERIFY_API);
  assert.ok(local(api));
  await page.evaluateOnNewDocument(origin => {
    const send = window.fetch.bind(window);
    window.fetch = (input, options) => send(
      typeof input === "string" && input.startsWith("https://feelcurve.com/api/")
        ? origin + input.slice("https://feelcurve.com".length) : input, options);
  }, api.origin);
}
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
  if ((!url.endsWith("/copies") && !url.endsWith("/usage")) || req.method() === "OPTIONS") return req.continue();
  const write = req.method() === "POST";
  if (write) posts.push({ body: JSON.parse(req.postData()), referrer: req.headers().referer });
  else reads.push(url);
  if (mode === "offline") return req.abort();
  if (mode === "live") return req.continue();
  const batch = url.endsWith("/effects/usage");
  const value = mode === "zero" ? 0 : 12866;
  if (mode === "race" && !write) await delay(800);
  return req.respond({ status: 200, contentType: "application/json",
    headers: { "access-control-allow-origin": base, "access-control-allow-credentials": "true" },
    body: JSON.stringify(batch ? { web: { "magnetic-button": value }, mcp: { "magnetic-button": mode === "layout" ? 145 : 0 } } :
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
  const sent = posts.length;
  await page.click(selector);
  await page.waitForSelector(selector + '[data-copy-status="copied"]');
  if (await page.$('[role=tab][id$="-tab-source"][aria-selected=true]')) return;
  for (let i = 0; i < 100 && posts.length === sent; i++) await delay(20);
  assert.equal(posts.length, sent + 1);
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
  await page.waitForFunction(() => performance.getEntriesByType("resource").some((r) => r.name.endsWith("/usage")));
  assert.equal(reads.length, 1);
  const sortPicker = "#effects [role=combobox]";
  await page.click(sortPicker);
  await page.waitForSelector("#effects [role=listbox]:not([hidden])");
  assert.equal((await page.$$("#effects [role=option]")).length, 4);
  await page.keyboard.press("End");
  await page.keyboard.press("Escape");
  assert.equal(await page.$eval(sortPicker, (el) => el.value), "recommended");
  await page.click(sortPicker);
  await page.click("#effects [role=option][id$=uses]");
  await page.waitForFunction(() => location.search.includes("sort=uses"));
  await page.goBack();
  await page.waitForSelector(sortPicker + "[value=recommended]");
  await page.goForward();
  await page.waitForSelector(sortPicker + "[value=uses]");
  const initial = await page.$eval(card, (el) => Number(el.querySelector("[data-copy-count]")?.dataset.copyCount ?? 0));
  await page.hover(card);
  await delay(300);
  await page.click("[data-effect-link=magnetic-button]");
  await page.waitForSelector("[data-reaction=like]:enabled");
  await page.click('[role=tab][id$="-tab-source"]');
  await copied(panel);
  await page.click("[data-share-status]");
  await page.waitForSelector("[data-share-status=shared]");
  await page.click('[role=tab][id$="-tab-prompt"]');
  await page.click("#effect-output header button[aria-expanded]");
  await page.click("#effect-output header button[aria-expanded] + div button:nth-child(4)");
  assert.equal(posts.length, 0);
  assert.equal(await page.evaluate(() => window.events.length), 0);
  await copied(copy);
  assert.ok(await page.evaluate(async () => (await navigator.clipboard.readText()).length > 400));
  await copied(panel);
  await expectCount(initial + 1);
  assert.equal(posts.length, 2);
  assert.equal(posts[0].body.browserId, posts[1].body.browserId);
  assert.notEqual(posts[0].body.requestId, posts[1].body.requestId);
  await page.focus("input[type=range]");
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector(panel + '[data-copy-status="idle"]');
  await copied(panel);
  await expectCount(initial + 1);
  assert.equal(posts.length, 3);
  assert.deepEqual(await page.evaluate(() => window.events.map((e) => e.data.surface)), ["effect_desktop", "prompt_panel", "prompt_panel"]);
  assert.ok(await page.evaluate(() => window.events.every((e) => !("browserId" in e.data))));
  await page.goBack();
  await page.waitForSelector(card + ' [data-copy-count="' + (initial + 1) + '"]');
  await page.reload({ waitUntil: "domcontentloaded" });
  await expectCount(initial + 1);
  assert.ok(page.url().includes("sort=uses"));
  console.log("PASS real clipboard, exclusions, duplicate, tuning, navigation, refresh and batch");

  await visit(detail + "?stack=vue&variant=retrofit&lang=en", "[data-retrofit-source]");
  await page.type("[data-retrofit-source]", "private-input-marker");
  await copied(panel);
  await expectCount(initial + 1);
  assert.equal(posts.at(-1).body.variant, "retrofit");
  assert.equal(posts.at(-1).body.stack, "vue");
  for (const { body, referrer } of posts) {
    assert.deepEqual(Object.keys(body).sort(), ["browserId", "lang", "requestId", "stack", "variant"]);
    assert.equal(body.browserId, posts[0].body.browserId);
    assert.ok(!referrer && !JSON.stringify(body).includes("private-input-marker"));
  }
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => { throw Error(); } } });
    document.execCommand = () => false;
  });
  await page.click(copy);
  await page.waitForSelector("[data-copy-status=failed]");
  assert.equal(posts.length, 4);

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
  // The first signed-in copy claims the guest credit. A new browser ID must
  // still resolve to this account when the session is present.
  for (const newBrowser of [false, true]) {
    if (newBrowser) await page.evaluate(() => localStorage.removeItem("fc-copy-browser"));
    const saved = page.waitForResponse((r) => r.url().endsWith("/copies") && r.request().method() === "POST");
    await copied(copy);
    assert.equal((await (await saved).json()).count, initial + 1);
  }
  assert.notEqual(posts.at(-1).body.browserId, posts[0].body.browserId);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector('[data-reaction=favorite][aria-pressed="true"]');
  await page.waitForSelector('[data-reaction=like][aria-pressed="true"]');
  await expectCount(initial + 1);
  console.log("PASS local registration, login, authenticated copy, favorite and like");
  mode = "offline";
  await visit(detail, copy);
  await copied(copy);
  await delay(200);
  assert.equal(await page.$(count), null);
  await visit("/effects?sort=uses", card);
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
      await visit("/effects?sort=uses", card + " " + count);
      if (!mobile) await page.hover(card);
      await page.waitForFunction(selector => getComputedStyle(document.querySelector(selector).parentElement).opacity === "1", {}, card + " " + count);
      await checkLayout("library-" + suffix);
      await visit(detail, count);
      await expectCount(13011);
      const title = await page.$eval(count, el => el.title);
      assert.ok(title.includes("13,011") && title.includes("12,866") && title.includes("145") && title.includes("MCP"));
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
