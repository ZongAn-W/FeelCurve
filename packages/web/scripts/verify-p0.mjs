// Run against a production build with VERIFY_BASE=http://127.0.0.1:3100.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const base = process.env.VERIFY_BASE ?? "http://127.0.0.1:3100";
const output = path.resolve(fileURLToPath(new URL("../../../output/", import.meta.url)), `p0-${Date.now()}`);
fs.mkdirSync(output, { recursive: true });
const slug = "magnetic-button";
const route = `${base}/effects/${slug}`;
const query = "?pull=32&glow=0&stack=vue&variant=full&lang=en";

for (const file of ["prompt.md", "spec.json"]) {
  const url = route + "/" + file;
  const response = await fetch(url + query);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.equal(response.headers.get("content-type"),
    (file === "prompt.md" ? "text/markdown" : "application/json") + "; charset=utf-8");
  const text = await response.text();
  assert.ok(text.includes("32px"));
  assert.ok((await (await fetch(url + query.replace("32", "17"))).text()).includes("17px"));
  assert.equal(await (await fetch(url + query)).text(), text);
  assert.equal((await fetch(base + "/effects/unknown-effect/" + file)).status, 404);
  assert.equal((await fetch(url, { method: "POST" })).status, 405);
}
const bad = await (await fetch(route + "/spec.json?pull=9999&glow=invalid&stack=x&variant=x&lang=x")).json();
assert.deepEqual([bad.params.pull, bad.params.glow, bad.stack, bad.variant, bad.lang], [36, true, "react", "full", "zh"]);
const sitemap = await fetch(base + "/sitemap.xml");
assert.equal(sitemap.status, 200);
assert.doesNotMatch(await sitemap.text(), /prompt\.md|spec\.json/);
console.log("PASS HTTP headers, isolation, invalid values, 404, 405 and sitemap");

const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
].find(file => file && fs.existsSync(file));
const browser = await puppeteer.launch({ executablePath, headless: true });
const marker = "TEST_ONLY_" + crypto.randomUUID();
const trigger = "#effect-output header button[aria-expanded]";
const menu = trigger + " + div";
const item = n => menu + ` button:nth-of-type(${n})`;
const tab = "#effect-output [role=tab]";
const clipboard = page => page.evaluate(() => navigator.clipboard.readText());

async function checkView(width, locale, theme) {
  const mobile = width === 390;
  const folder = path.join(output, [width, locale, theme].join("-"));
  fs.mkdirSync(folder);
  const page = await browser.newPage();
  const errors = [];
  let leaked = false;
  page.on("pageerror", err => errors.push(err.message));
  page.on("request", req => {
    leaked ||= (req.url() + req.postData() + JSON.stringify(req.headers())).includes(marker);
  });
  page.on("console", msg => { leaked ||= msg.text().includes(marker); });
  await page.setViewport({ width, height: mobile ? 844 : 960, isMobile: mobile, hasTouch: mobile });
  const cdp = await page.createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: folder });
  await page.evaluateOnNewDocument((lang, mode) => {
    localStorage.setItem("fc-theme", mode);
    localStorage.setItem("fc-locale", lang);
    window.events = [];
    window.umami = { track: (...args) => window.events.push(args) };
  }, locale, theme);
  const click = selector => mobile ? page.tap(selector) : page.click(selector);
  const screenshot = name => page.screenshot({ path: path.join(folder, name + ".png") });
  const center = selector => page.$eval(selector, element => element.scrollIntoView({ block: "center", behavior: "instant" }));
  async function geometry(selector) {
    const issues = await page.$$eval(selector, elements => {
      const problems = [];
      if (document.documentElement.scrollWidth > innerWidth) problems.push("page overflow");
      for (const el of elements) {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        if (r.left < 0 || r.right > innerWidth || !el.contains(hit)) problems.push(el.textContent);
      }
      return problems;
    });
    assert.deepEqual(issues, []);
  }
  await page.goto(route + query.replace("full", "retrofit"), { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-retrofit-source]");
  await page.waitForFunction(lang => document.documentElement.lang.startsWith(lang), {}, locale);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
  await page.evaluate(() => document.fonts.ready);
  const pull = 'input[type=range][max="36"]';
  await page.focus(pull);
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(() => new URL(location.href).searchParams.get("pull") === "33");
  await page.focus("[data-retrofit-source]");
  await page.keyboard.sendCharacter(marker);
  await page.waitForSelector('[data-retrofit-source-state="filled"]');
  await center("#effect-output header");
  await click("#effect-output [data-copy-status]");
  await page.waitForSelector('#effect-output [data-copy-status="copied"]');
  assert.ok((await clipboard(page)).includes(marker));
  await center("[data-share-status]");
  await click("[data-share-status]");
  await page.waitForSelector('[data-share-status="shared"]');
  const preset = await clipboard(page);
  assert.ok(!preset.includes(marker) && preset.includes("pull=33"));
  await center(trigger);
  await page.focus(trigger);
  await page.keyboard.press("Enter");
  await page.waitForSelector(menu + ":not([hidden])");
  await page.keyboard.press("ArrowDown");
  assert.ok(await page.$eval(item(1), el => el === document.activeElement));
  await page.keyboard.press("Escape");
  assert.ok(await page.$eval(trigger, el => el === document.activeElement && el.ariaExpanded === "false"));
  await click(trigger);
  await page.waitForSelector(menu + " p", { visible: true });
  await geometry(`${tab}, ${trigger}, #effect-output [data-copy-status], ${menu} button`);
  await screenshot("menu");
  await click(item(3));
  await page.waitForFunction((s, word) => document.querySelector(s).textContent === word,
    {}, item(3), locale === "zh" ? "已复制" : "Copied");
  const link = await clipboard(page);
  assert.ok(link.startsWith(route + "/prompt.md?") && !link.includes(marker));
  await page.keyboard.press("Escape");
  async function download(index, filename) {
    await click(trigger);
    await page.waitForSelector(item(index), { visible: true });
    await click(item(index));
    const full = path.join(folder, filename);
    for (let i = 0; i < 100 && !fs.existsSync(full); i++) await delay(60);
    const body = fs.readFileSync(full, "utf8");
    assert.ok(!body.includes(marker));
    return body;
  }
  const md = await download(1, slug + ".vue.retrofit.en.md");
  const data = JSON.parse(await download(2, slug + ".vue.retrofit.en.json"));
  const all = await download(4, slug + "-prompts.md");
  assert.equal(md, data.prompt);
  assert.equal(md, await (await fetch(link)).text());
  assert.ok(all.includes(md));
  assert.deepEqual([data.params.pull, data.params.glow, data.stack, data.variant, data.lang], [33, false, "vue", "retrofit", "en"]);
  assert.deepEqual(data, await (await fetch(link.replace("prompt.md", "spec.json"))).json());
  const shared = new URL(preset);
  const exported = new URL(data.presetUrl);
  shared.searchParams.sort();
  exported.searchParams.sort();
  assert.equal(exported.href, shared.href);
  assert.equal(await page.evaluate(s => JSON.stringify([localStorage, sessionStorage, window.events, location.href]).includes(s), marker), false);
  assert.equal(leaked, false);
  await page.focus(tab);
  await page.keyboard.press("ArrowRight");
  await page.focus("#effect-output summary");
  await page.keyboard.press("Space");
  await page.waitForSelector("#effect-output details[open]");
  await center("#effect-output details");
  const details = await page.$eval("#effect-output details", el => el.innerText);
  for (const part of ["React 19", "MagneticButton.tsx", "constants.ts", "motion", "Tailwind CSS v4", "@/*"]) assert.ok(details.includes(part), part);
  await geometry("#effect-output summary");
  await screenshot("dependencies");
  await click("#effect-output [data-copy-status]");
  await page.waitForSelector('#effect-output [data-copy-status="copied"]');
  assert.ok((await clipboard(page)).includes("export function MagneticButton"));

  const term = locale === "zh" ? "购物车数量" : "cart quantity";
  await page.goto(base + "/effects", { waitUntil: "networkidle2" });
  await page.focus("#effect-search");
  await page.keyboard.sendCharacter(term);
  await page.waitForFunction(() => document.querySelectorAll("[data-effect-card]").length === 1);
  assert.equal(await page.$eval("[data-effect-card]", el => el.dataset.effectCard), "drag-stepper");
  assert.equal(new URL(page.url()).searchParams.get("q"), term);
  const title = await page.$eval("[data-effect-link]", el => el.innerText);
  await center("#effect-search");
  await geometry("#effect-search");
  await screenshot("catalog");
  if (mobile) await page.tap('header [aria-haspopup="dialog"]');
  else {
    await page.keyboard.down("Control");
    await page.keyboard.press("k");
    await page.keyboard.up("Control");
  }
  await page.waitForSelector("input[aria-controls=command-results]");
  await page.keyboard.sendCharacter(term);
  await page.waitForFunction(() => document.querySelectorAll("#command-results [role=option]").length === 1);
  assert.ok((await page.$eval("#command-results", el => el.innerText)).includes(title));
  await geometry("#command-results [role=option]");
  await screenshot("palette");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => location.pathname === "/effects/drag-stepper");
  assert.deepEqual(errors, []);
  await page.close();
  console.log("PASS", width, locale, theme, "downloads, privacy, clipboard, dependencies, search and keyboard");
}

try {
  console.log(await browser.version(), output);
  await browser.defaultBrowserContext().overridePermissions(base, ["clipboard-read", "clipboard-write"]);
  await checkView(1440, "zh", "dark");
  await checkView(390, "en", "light");
  await checkView(390, "zh", "dark");
  await checkView(1440, "en", "light");
} finally {
  await browser.close();
}
