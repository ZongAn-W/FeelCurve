import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const base = process.env.VERIFY_BASE ?? "http://127.0.0.1:3100";
const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
assert.ok(executablePath, "Set CHROME_PATH to a Chromium browser");
const slugs = [
  "scroll-text-reveal", "scroll-card-stack", "scroll-parallax", "scroll-image-zoom", "auto-hide-nav",
];
const output = process.env.SCROLL_SHOTS;
if (output) mkdirSync(output, { recursive: true });
const browser = await puppeteer.launch({ headless: true, executablePath });
const errors = [];
const scene = "[data-scroll-scene]";
const stage = "[data-effect-preview] .demoStage";
const reduce = (page, enabled) => page.emulateMediaFeatures([
  { name: "prefers-reduced-motion", value: enabled ? "reduce" : "no-preference" },
]);

async function visit(page, path, lang, selector) {
  const response = await page.goto(base + path, { waitUntil: "domcontentloaded" });
  assert.equal(response.status(), 200, path);
  await page.waitForSelector(selector, { visible: true });
  await page.waitForFunction((lang) => document.documentElement.lang.startsWith(lang), {}, lang);
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth
  ), path);
}

async function swipe(page, element) {
  const { x, y, width, height } = await element.boundingBox();
  await page.touchscreen.touchStart(x + width / 2, y + height * 0.8);
  for (let step = 1; step <= 8; step++) {
    await page.touchscreen.touchMove(x + width / 2, y + height * (0.8 - step * 0.07));
    await delay(30);
  }
  await page.touchscreen.touchEnd();
}

async function verify(lang, mobile) {
  const page = await browser.newPage();
  // Each locale must fetch the production HTML, even after a previous visit.
  await page.setCacheEnabled(false);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (/hydrat/i.test(message.text()) && message.type() === "error") errors.push(message.text());
  });
  await page.setViewport(mobile
    ? { width: 390, height: 844, hasTouch: true, isMobile: true }
    : { width: 1440, height: 1000 });
  await page.evaluateOnNewDocument((lang) => {
    localStorage.setItem("fc-locale", lang);
    localStorage.setItem("fc-theme", lang === "zh" ? "dark" : "light");
  }, lang);
  await reduce(page, false);
  await visit(page, "/effects?category=scroll", lang, scene);
  await page.waitForSelector("[data-stage=scroll-text-reveal] [data-scroll-scene][tabindex='0']");
  const cards = await page.$$eval("[data-effect-card]", (nodes) => nodes.map((node) => node.dataset.effectCard));
  const total = await page.$eval('[aria-controls=effect-results][aria-pressed=true]', (el) => Number(el.lastElementChild.textContent));
  assert.equal(cards.length, total);
  for (const slug of [...slugs, "pull-to-refresh"]) assert.ok(cards.includes(slug), slug);

  // Wait for lazy previews and their native scroll ranges.
  async function visiblePreview(slug, selector) {
    const card = await page.waitForSelector(`[data-effect-card="${slug}"]`);
    await card.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    const ready = `[data-effect-preview="${slug}"]:not([data-preview-frozen]) ${selector}`;
    // Scrolling the library can temporarily freeze the preview and drop
    // its focus. Wait for a stable, interactive box before sending keys.
    await page.waitForFunction(async (query) => {
      const node = document.querySelector(query);
      if (!node || !node.clientHeight || node.scrollHeight <= node.clientHeight ||
          document.querySelector("[data-moving]")) return false;
      const y = node.getBoundingClientRect().top;
      await new Promise((resolve) => setTimeout(resolve, 350));
      return document.querySelector(query) === node &&
        !document.querySelector("[data-moving]") &&
        Math.abs(y - node.getBoundingClientRect().top) < 1;
    }, { timeout: 8000 }, ready);
    return page.waitForSelector(ready, { visible: true });
  }
  const list = await visiblePreview("pull-to-refresh", "[data-demo=pull-to-refresh] [role=region]");
  await list.evaluate((node) => node.focus({ preventScroll: true }));
  assert.ok(await list.evaluate((node) => document.activeElement === node));
  if (mobile) await swipe(page, list);
  else await page.keyboard.press("End");
  await page.waitForFunction((node) => node.scrollTop > 0, { timeout: 3500 }, list);
  const box = await list.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 100, { steps: 5 });
  await page.mouse.up();
  assert.equal(await page.$eval("[data-demo=pull-to-refresh]", (node) => node.dataset.status), "idle");
  console.log("PASS", lang, "pull-to-refresh ignores pulls below the top");
  for (const slug of slugs) {
    const card = await page.waitForSelector(`[data-effect-card="${slug}"]`);
    const preview = await visiblePreview(slug, scene);
    assert.ok(await preview.evaluate((el) => el.scrollHeight > el.clientHeight), slug);
    if (output) await card.screenshot({ path: `${output}/${lang}-card-${slug}.png` });
  }
  for (const slug of slugs) {
    const nav = slug === "auto-hide-nav";
    await visit(page, "/effects/" + slug, lang, scene);
    await page.waitForFunction((selector) => {
      const el = document.querySelector(selector);
      return el.scrollHeight > el.clientHeight;
    }, {}, scene);
    if (mobile) await page.click("[data-effect-preview] [role=group] button:last-child");
    const el = await page.$(scene);
    await el.evaluate((node) => {
      node.scrollIntoView({ block: "center", behavior: "instant" });
      node.focus({ preventScroll: true });
    });
    if (mobile) await swipe(page, el);
    else await page.keyboard.press("ArrowDown");
    await page.waitForFunction((s) => document.querySelector(s).scrollTop > 0, {}, scene);
    await delay(350);
    const max = await el.evaluate((node) => node.scrollHeight - node.clientHeight);
    async function scroll(top) {
      await el.evaluate((node, top) => node.scrollTo(0, top), top);
      await delay(slug === "scroll-parallax" ? 720 : 280);
      assert.equal(await el.evaluate((node) => node.scrollTop), top, slug);
    }
    await scroll(0);
    const snapshot = () => el.evaluate((node) =>
      Array.from(node.querySelectorAll("[style]"), (child) =>
        Array.from(child.style).sort().map((key) => [key, child.style.getPropertyValue(key)])));
    const initial = await snapshot();
    await scroll(Math.round(max / 2));
    const middle = await snapshot();
    assert.notDeepEqual(middle, initial, slug);
    if (output) {
      // ElementHandle.screenshot can scroll a nested mobile preview back to zero.
      const clip = await page.$eval(stage, (node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return { x: x + scrollX, y: y + scrollY, width, height };
      });
      await page.screenshot({
        clip, captureBeyondViewport: false, path: `${output}/${lang}-stage-${slug}.png`,
      });
      assert.equal(await el.evaluate((node) => node.scrollTop), Math.round(max / 2), slug);
    }
    await scroll(max);
    if (nav) {
      assert.ok(await el.$eval("nav", (bar) => bar.style.transform.includes("-100%")));
      await scroll(max - 60);
      assert.equal(await el.$eval("nav", (bar) => bar.style.transform), "none");
      await scroll(max);
      await page.keyboard.press("Tab");
      assert.ok(await el.$eval("nav", (bar) => bar.contains(document.activeElement)));
      assert.equal(await el.$eval("nav", (bar) => bar.style.transform), "none");
      await el.focus();
      await scroll(max);
    } else {
      assert.notDeepEqual(await snapshot(), middle, slug);
      await scroll(Math.round(max / 2));
      assert.deepEqual(await snapshot(), middle, slug);
      await scroll(max);
    }
    const before = await page.evaluate(() => scrollY);
    if (mobile) await swipe(page, el);
    else {
      const { x, y, width, height } = await el.boundingBox();
      await page.mouse.move(x + width / 2, y + height / 2);
      await page.mouse.wheel({ deltaY: 180 });
    }
    await page.waitForFunction((y) => scrollY > y, { timeout: 4000 }, before);
    await scroll(0);
    assert.deepEqual(await snapshot(), initial, slug);
    await reduce(page, true);
    await delay(160);
    if (nav) {
      await scroll(max);
      assert.equal(await el.$eval("nav", (bar) => bar.style.transform), "none");
    } else if (slug === "scroll-card-stack") {
      assert.equal(await el.$$eval("li", (items) => items.filter((li) =>
        getComputedStyle(li).position === "static").length), 3);
    } else {
      assert.ok(await el.evaluate((node) => node.scrollHeight === node.clientHeight), slug);
    }
    await reduce(page, false);
    if (nav) {
      await delay(300);
      assert.equal(await el.$eval("nav", (bar) => bar.style.transform), "none");
      await scroll(0);
      await scroll(35);
      assert.ok(await el.$eval("nav", (bar) => bar.style.transform.includes("-100%")));
    } else {
      await page.waitForFunction((node, max) => node.scrollHeight - node.clientHeight === max, {}, el, max);
      await scroll(Math.round(max / 2));
      await reduce(page, true);
      await delay(160);
      await reduce(page, false);
      await page.waitForFunction((node, max) => Math.abs(node.scrollTop - max / 2) <= 1, { timeout: 3000 }, el, max);
      const distance = (await page.$$("input[type=range]")).at(-1);
      await distance.focus();
      await page.keyboard.press("ArrowRight");
      await page.waitForFunction((node, max) => {
        const range = node.scrollHeight - node.clientHeight;
        return range > max && Math.abs(node.scrollTop - range / 2) <= 1;
      }, { timeout: 3500 }, el, max);
    }
    const slider = await page.waitForSelector("input[type=range]");
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    const value = await slider.evaluate((node) => node.value);
    await page.waitForFunction((value) => {
      const query = new URLSearchParams(location.search);
      return [...query.values()].includes(value)
        && document.querySelector(".prompt-body")?.innerText.includes(value);
    }, { timeout: 5000 }, value);
    console.log("PASS", lang, slug, max);
  }
  await page.close();
}

try {
  await verify("zh", false);
  await verify("en", true);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
