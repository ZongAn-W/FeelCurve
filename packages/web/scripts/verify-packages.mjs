// Exercise migrated card and detail frames on a disposable local catalog.
import puppeteer from "puppeteer-core";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const base = process.env.VERIFY_BASE;
assert.match(base ?? "", /^http:\/\/127\.0\.0\.1:\d+$/);
assert.equal(process.env.VERIFY_DISPOSABLE, "1");
const dir = resolve(process.env.VERIFY_PACKS_DIR);
const index = JSON.parse(readFileSync(join(dir, "migration-index.json"), "utf8"));
const output = resolve(process.env.VERIFY_OUTPUT);
mkdirSync(output, { recursive: true });
const browser = await puppeteer.launch({
  headless: true,
  protocolTimeout: 20000,
  executablePath: process.env.CHROME_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
const hash = (data) => createHash("sha256").update(data).digest("hex");
const work = [];
for (const { slug } of index) {
  assert.match(slug, /^[a-z0-9-]+$/);
  if (process.env.ONLY && !process.env.ONLY.split(",").includes(slug)) continue;
  for (const mode of process.env.DETAIL_ONLY ? ["detail"] : ["card", "detail"]) work.push({ slug, mode });
}
const total = work.length;
const results = [];
async function test(page, slug, mode) {
  const errors = [];
  const error = (e) => errors.push(String(e.message).slice(0, 180));
  page.on("pageerror", error);
  const dir = join(output, slug);
  mkdirSync(dir, { recursive: true });
  const path = (name) => join(dir, mode + "-" + name + ".webp");
  const result = { slug, mode, errors };
  try {
    const res = await page.goto(base + (mode === "card" ? "/effects?q=" : "/effects/") + slug, {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    assert.equal(res.status(), 200);
    const iframe = await page.waitForSelector('iframe[title="' + slug + '"]', {
      visible: true,
      timeout: 22000,
    });
    await iframe.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const frame = await iframe.contentFrame();
    await frame.waitForFunction(
      () => {
        const c = document.querySelector(".fc-content");
        return c?.firstElementChild && c.offsetWidth > 0 && c.offsetHeight > 0;
      },
      { timeout: 8500 },
    );
    await sleep(180);
    const r = await iframe.boundingBox();
    const clip = {
      x: r.x,
      y: r.y + (await page.evaluate(() => window.scrollY)),
      width: r.width,
      height: r.height,
    };
    const snap = async (name) => {
      const bytes = await page.screenshot({
        clip,
        path: path(name),
        type: "webp",
        quality: 83,
        captureBeyondViewport: true,
      });
      return hash(bytes);
    };
    const point = await frame.evaluate((slug) => {
      const root = document.querySelector(".fc-content");
      const b = root.getBoundingClientRect();
      const controls = root.querySelectorAll(
        'input,button,[role="slider"],[role="button"],[tabindex="0"],canvas,[draggable="true"],[data-drag],a',
      );
      const candidates = [...controls, root.firstElementChild];
      const alternative = new Set([
        "nav-indicator",
        "moving-underline-links",
        "masonry-filter",
        "raised-tab-bar",
        "status-badges",
        "period-bars",
        "revision-diff",
        "gantt-schedule",
        "radar-profile",
        "event-timeline",
        "uptime-history",
        "avatar-group",
        "multi-step-form",
        "storage-quota",
      ]);
      if (alternative.has(slug) && controls.length > 1) candidates.unshift(controls[1]);
      for (const el of candidates) {
        const t = el.getBoundingClientRect();
        if (t.width <= 4 || t.height <= 4 || el.disabled) continue;
        const x = t.x + t.width / 2,
          y = t.y + t.height / 2;
        if (x < 1 || x >= innerWidth - 1 || y < 1 || y >= innerHeight - 1) continue;
        if (!el.contains(document.elementFromPoint(x, y))) continue;
        return {
          x,
          y,
          w: innerWidth,
          h: innerHeight,
          kind: el.getAttribute("role") || el.localName,
          label: (el.getAttribute("aria-label") || el.textContent || "").slice(0, 48),
          content: [Math.round(b.width), Math.round(b.height)],
        };
      }
      return {
        x: innerWidth / 2,
        y: innerHeight / 2,
        w: innerWidth,
        h: innerHeight,
        kind: "center",
        content: [Math.round(b.width), Math.round(b.height)],
      };
    }, slug);
    result.target = point;
    const x = r.x + (point.x * r.width) / point.w,
      y = r.y + (point.y * r.height) / point.h;
    const before = await snap("before");
    await page.mouse.move(x, y, { steps: 3 });
    await page.mouse.down();
    if (slug === "swipe-to-delete") await page.mouse.move(x - 86, y, { steps: 8 });
    else if (slug === "corner-peel") {
      await page.mouse.up();
      await frame.focus('[role="button"],button');
      await page.keyboard.press("Enter");
    } else if (slug === "reading-progress-ring") {
      await page.mouse.up();
      await frame.focus("[data-scroll-scene]");
      await page.keyboard.press("PageDown");
      await frame.waitForFunction(() => document.querySelector("[data-scroll-scene]").scrollTop > 5, {
        timeout: 3000,
      });
    } else if (["input", "slider", "canvas", "div", "svg", "section", "center"].includes(point.kind))
      await page.mouse.move(x + (point.x < point.w * 0.58 ? 1 : -1) * Math.min(r.width * 0.19, 55), y - 6, {
        steps: 4,
      });
    await sleep(70);
    const middle = await snap("during");
    if (slug !== "corner-peel" && slug !== "reading-progress-ring") await page.mouse.up();
    if (slug.startsWith("scroll-") || slug === "auto-hide-nav") {
      const target = await frame.$("[data-scroll-scene],[role=region][tabindex]");
      if (target) {
        await target.focus();
        await page.keyboard.press("PageDown");
      }
    }
    await sleep(250);
    const after = await snap("after");
    result.changed = before !== middle || before !== after;
    result.alive = await frame.evaluate(() =>
      Boolean(document.querySelector(".fc-content")?.firstElementChild),
    );
    if (!result.alive) throw Error("Demo unmounted");
    if (mode === "detail") {
      await page.waitForSelector('input[type="range"]', { timeout: 2800 });
      await page.$eval('input[type="range"]', (el) => {
        const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        s.call(el, el.value === el.max ? el.min : el.max);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
  } catch (e) {
    errors.push(e.message.slice(0, 250));
    try {
      await page.mouse.up();
    } catch {}
  } finally {
    page.off("pageerror", error);
  }
  return result;
}
async function worker() {
  const context = await browser.createBrowserContext();
  let page;
  let i = 0;
  while (work.length) {
    const { slug, mode } = work.shift();
    if (!page || i++ % 18 === 0) {
      if (page) await page.close();
      page = await context.newPage();
      await page.setViewport({ width: 1360, height: 900 });
    }
    const result = await test(page, slug, mode);
    results.push(result);
    writeFileSync(join(output, slug, mode + ".json"), JSON.stringify(result, null, 2));
    if (result.errors.length || results.length % 10 === 0)
      console.log(results.length + "/" + total, slug, mode, result.errors.join(" "));
  }
  await context.close();
}
try {
  await Promise.all(Array.from({ length: Number(process.env.JOBS || 1) }, worker));
} finally {
  await browser.close();
}
writeFileSync(join(output, "results.json"), JSON.stringify(results, null, 2));
const failed = results.filter((r) => r.errors.length);
console.log(
  "Completed",
  results.length,
  "changed",
  results.filter((r) => r.changed).length,
  "failed",
  failed.length,
);
if (failed.length) process.exitCode = 1;
