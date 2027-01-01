import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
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
const browser = await puppeteer.launch({ headless: true, executablePath });
const errors = [];
const demos = [
  ["tear-off-ticket", "long", "threshold", 72, 580],
  ["crosshair-reveal", "coarse", "grid", 25, 360],
  ["scroll-minimap", "wide", "width", 80, 880],
  ["prismatic-headline", "broad", "radius", 112, 1500],
  ["hanging-gallery", "sway", "angle", 26, 1360],
  ["noise-dissolve", "rugged", "roughness", 90, 1700],
  ["disc-carousel", "steep", "tilt", 64, 800],
  ["voxel-burst", "slow", "holdMs", 1400, 1800],
  ["fractured-type", "wide", "gap", 24, 560],
  ["curtain-menu", "cascade", "stagger", 100, 600],
  ["scissor-reveal", "long", "threshold", 85, 1600],
  ["scroll-refraction", "prism", "dispersion", 28, 960],
];

async function check(page, slug, mobile, card) {
  const root = `[data-demo="${slug}"]`;
  if (card) {
    const shell = await page.waitForSelector(`[data-effect-card="${slug}"]`);
    await shell.evaluate(n => n.scrollIntoView({ block: "center", behavior: "instant" }));
  }
  const el = await page.waitForSelector(root, { visible: true });
  await el.evaluate(n => n.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.evaluate(() => document.fonts.ready);
  await wait(220);
  const buttons = await el.$$("button");
  const first = buttons[0];
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (process.env.VERIFY_SHOTS) {
    const stage = await el.evaluateHandle(n => n.closest(".demoStage"));
    await stage.screenshot({ path: `${process.env.VERIFY_SHOTS}/${mobile ? "mobile" : "desktop"}-${card ? "card" : "detail"}-${slug}.png` });
  }

  async function drag(dx, dy, cancel = false) {
    const box = await first.boundingBox();
    const ratio = slug === "crosshair-reveal" ? 0.6 : 0.5;
    const x = Math.round(box.x + box.width * ratio);
    const y = Math.round(box.y + box.height * ratio);
    if (mobile) {
      await page.touchscreen.touchStart(x, y);
      await page.touchscreen.touchMove(x + dx, y + dy);
      await page.touchscreen.touchEnd();
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 5 });
      if (cancel === "retreat") await page.mouse.move(x + 12, y);
      else if (cancel) await page.keyboard.press("Escape");
      await page.mouse.up();
    }
  }

  if (slug === "curtain-menu") {
    const current = () => el.$eval("[role=status]", n => n.textContent);
    const initial = await current();
    await first.press("Enter");
    await page.waitForFunction(n => n === document.activeElement, {}, buttons[1]);
    await page.keyboard.press("ArrowDown");
    assert.equal(await el.$eval("[data-preview-index]", n => n.dataset.previewIndex), "1");
    assert.equal(await current(), initial);
    await page.keyboard.press("Escape");
    assert.ok(await first.evaluate(n => n === document.activeElement && n.ariaExpanded === "false"));
    assert.equal(await current(), initial);
    if (mobile) await first.tap();
    else await first.click();
    await wait(mobile ? 100 : 550);
    if (mobile) await buttons[3].tap();
    else await buttons[3].click();
    assert.match(await current(), /Forest|松林/);
    assert.equal(await first.evaluate(n => n.ariaExpanded), "false");
  } else if (slug === "scissor-reveal") {
    const opened = () => first.evaluate(n => n.ariaPressed);
    const box = await first.boundingBox();
    const start = Math.round(box.x + box.width * .1);
    const y = Math.round(box.y + box.height / 2);
    if (!mobile) {
      for (const mode of ["early", "cancel", "retreat"]) {
        await page.mouse.move(start, y);
        await page.mouse.down();
        await page.mouse.move(start + box.width * (mode === "early" ? .53 : .63), y, { steps: 5 });
        if (mode === "cancel") await page.keyboard.press("Escape");
        if (mode === "retreat") await page.mouse.move(start + 10, y);
        await page.mouse.up();
        await wait(480);
        assert.equal(await opened(), "false");
      }
      await page.mouse.move(start, y);
      await page.mouse.down();
      await page.mouse.move(start + box.width * .6, y, { steps: 6 });
      await page.mouse.up();
    } else {
      await page.touchscreen.touchStart(start, y);
      await page.touchscreen.touchMove(start + box.width * .62, y);
      await page.touchscreen.touchEnd();
    }
    await page.waitForFunction(n => n.ariaPressed === "true", { timeout: 2500 }, first);
    await first.press("Enter");
    assert.equal(await opened(), "false");
  } else if (slug === "scroll-refraction") {
    const region = await el.$("[role=region]");
    const read = () => region.$eval("canvas", n => n.toDataURL());
    const original = await read();
    const compare = async () => {
      await first.click();
      await wait(90);
    };
    const bands = () => region.$eval("canvas", canvas => {
      const ctx = canvas.getContext("2d");
      return [[0, 100], [100, 136], [236, 100]].map(([y, h]) => {
        const pixels = ctx.getImageData(0, y, canvas.width, h).data;
        let sum = 0;
        for (let i = 0; i < pixels.length; i += 4) sum += pixels[i] * 3 + pixels[i + 1] * 5 + pixels[i + 2];
        return sum;
      });
    });
    const before = await bands();
    await compare();
    const after = await bands();
    assert.notEqual(before[0], after[0]);
    assert.equal(before[1], after[1]);
    assert.notEqual(before[2], after[2]);
    await compare();
    assert.ok(await read() === original, "comparison must restore the same pixels");
    await region.evaluate(n => { n.scrollTop = 320; });
    await wait(130);
    const middle = await read();
    assert.ok(middle !== original, "second panel missing");
    await compare();
    assert.equal(await region.evaluate(n => n.scrollTop), 320);
    await compare();
    assert.ok(await read() === middle, "comparison changed the scroll position");
    if (!card) {
      await page.$eval("[data-preset=prism]", n => n.click());
      await page.waitForFunction(n => Math.abs(n.scrollTop - 480) <= 1, { timeout: 2500 }, region);
      await page.$eval("[data-preset=default]", n => n.click());
      await page.waitForFunction(n => Math.abs(n.scrollTop - 320) <= 1, { timeout: 2500 }, region);
    }
    await region.press("End");
    await page.waitForFunction(n => Math.abs(n.scrollTop - 640) <= 1, { timeout: 2000 }, region);
    await wait(120);
    assert.ok(await read() !== middle, "last panel missing");
    await region.press("Home");
    await page.waitForFunction(n => n.scrollTop === 0, { timeout: 2000 }, region);
    await wait(100);
    assert.ok(await read() === original, "scrolling back changed the artwork");
  } else if (slug === "disc-carousel") {
    const current = () => el.$eval("[role=status]", n => n.textContent);
    if (!mobile) {
      await drag(-35, 0);
      assert.match(await current(), /1 \/ 5/);
      await drag(-55, 0, "retreat");
      assert.match(await current(), /1 \/ 5/);
      await drag(-60, 0, true);
      assert.match(await current(), /1 \/ 5/);
    }
    await drag(mobile ? -52 : -36, 0);
    assert.match(await current(), /2 \/ 5/);
    await first.press("ArrowLeft");
    await first.press("ArrowLeft");
    assert.match(await current(), /5 \/ 5/);
    await first.press("ArrowRight");
    assert.match(await current(), /1 \/ 5/);
    await first.click({ offset: { x: 32, y: 64 } });
    assert.match(await current(), /5 \/ 5/);
  } else if (slug === "voxel-burst") {
    const phase = () => first.evaluate(n => n.dataset.phase);
    const waitFor = state => page.waitForFunction((n, s) => n.dataset.phase === s, { timeout: 3500 }, first, state);
    await first.focus();
    await page.keyboard.down("Space");
    await waitFor("charging");
    await page.keyboard.press("Escape");
    await page.keyboard.up("Space");
    assert.equal(await phase(), "idle");
    await first.press("Enter", { delay: 90 });
    assert.equal(await phase(), "idle");
    const box = await first.boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    if (mobile) await page.touchscreen.touchStart(x, y);
    else {
      await page.mouse.move(x, y);
      await page.mouse.down();
    }
    await waitFor("charging");
    await waitFor("burst");
    await waitFor("idle");
    if (mobile) await page.touchscreen.touchEnd();
    else await page.mouse.up();
    assert.equal(await phase(), "idle");
  } else if (slug === "fractured-type") {
    const pinned = () => first.evaluate(n => n.ariaPressed);
    if (mobile) await first.tap();
    else {
      await first.hover();
      await wait(320);
      const offset = await first.$eval("[style*='clip-path']", n => new DOMMatrix(getComputedStyle(n).transform).m42);
      assert.ok(offset < 0, "upper edge did not split");
      await first.click();
      await page.mouse.move(0, 0);
    }
    assert.equal(await pinned(), "true");
    await first.press("Escape");
    assert.equal(await pinned(), "false");
    await first.press("Enter");
    assert.equal(await pinned(), "true");
    await first.press("Space");
    assert.equal(await pinned(), "false");
  } else if (slug === "tear-off-ticket") {
    const torn = () => first.evaluate(n => n.getAttribute("aria-pressed"));
    if (!mobile) {
      await drag(60, 0, true);
      assert.equal(await torn(), "false");
      await drag(65, 0, "retreat");
      assert.equal(await torn(), "false");
      await drag(47, 0);
      assert.equal(await torn(), "false");
    }
    await drag(mobile ? 52 : 48, 0);
    assert.equal(await torn(), "true");
    await page.waitForFunction(n => {
      const stamp = n.querySelector("[role=status]");
      return stamp?.textContent.trim() && getComputedStyle(stamp).opacity === "1";
    }, { timeout: 3000 }, el);
    await first.press("Enter");
    assert.equal(await torn(), "false");
    await first.press("Space");
    assert.equal(await torn(), "true");
  } else if (slug === "crosshair-reveal") {
    const position = () => first.$eval("[aria-live]", n => n.textContent);
    if (!mobile) {
      await drag(-70, -45, true);
      assert.equal(await position(), "X 60%, Y 60%");
    }
    await drag(-66, -58);
    assert.match(await position(), /X [1-4]0%, Y [1-4]0%/);
    await first.press("Enter");
    assert.equal(await position(), "X 100%, Y 100%");
    await first.press("ArrowLeft");
    assert.equal(await position(), "X 90%, Y 100%");
  } else if (slug === "prismatic-headline") {
    const canvas = await first.$("canvas");
    const sample = () => canvas.evaluate(n => n.toDataURL());
    const initial = await sample();
    await first.press("Enter");
    await wait(mobile ? 30 : 260);
    assert.ok(await sample() !== initial, "headline did not fill");
    await first.press("Escape");
    assert.ok(await sample() === initial, "Escape left a trail");
    if (mobile) await first.tap();
    else await first.hover();
    await page.waitForFunction(n => n.dataset.active === "true", {}, canvas);
    if (!mobile) {
      await page.waitForFunction(n => n.dataset.active === "false", {}, canvas);
      assert.ok(await sample() === initial, "headline did not fade");
    }
  } else if (slug === "hanging-gallery") {
    const current = () => el.$eval("[role=status]", n => n.textContent);
    if (!mobile) {
      await drag(-39, 0);
      assert.match(await current(), /1 \/ 5/);
      await drag(-55, 0, true);
      assert.match(await current(), /1 \/ 5/);
      await drag(-55, 0, "retreat");
      assert.match(await current(), /1 \/ 5/);
    }
    await drag(mobile ? -50 : -40, 0);
    assert.match(await current(), /2 \/ 5/);
    await first.press("ArrowLeft");
    await first.press("ArrowLeft");
    assert.match(await current(), /5 \/ 5/);
    await first.press("Enter");
    assert.match(await current(), /1 \/ 5/);
  } else if (slug === "noise-dissolve") {
    const canvas = await first.$("canvas");
    const sample = () => canvas.evaluate(n => n.toDataURL());
    const initial = await sample();
    if (!mobile) {
      await first.click({ offset: { x: 20, y: 20 } });
      await wait(420);
      const middle = await sample();
      assert.ok(middle !== initial, "missing dissolution");
      await first.click();
      await page.waitForFunction(n => n.dataset.active === "false", {}, canvas);
      assert.ok(await sample() === initial, "reversal left pixels behind");
      await first.press("Enter");
      await wait(250);
      await first.press("Escape");
      assert.ok(await sample() === initial, "canceled reveal changed the scene");
    }
    if (mobile) await first.tap();
    else await first.press("Enter");
    await page.waitForFunction(n => n.ariaPressed === "true", {}, first);
    assert.ok(await sample() !== initial, "night view missing");
  } else if (slug === "scroll-minimap") {
    const region = await el.$("[role=region]");
    const progress = () => region.evaluate(n => n.scrollTop / n.clientHeight);
    await region.evaluate(n => { n.scrollTop = n.clientHeight; });
    await page.waitForFunction(n => n.ariaCurrent === "true", {}, buttons[1]);
    if (!mobile) {
      await buttons[3].press("Enter");
      await wait(80);
      await page.keyboard.press("Escape");
      const stopped = await progress();
      assert.ok(stopped > 1 && stopped < 3);
      await wait(110);
      assert.equal(await progress(), stopped);
    }
    if (mobile) await buttons[3].tap();
    else await buttons[3].press("Enter");
    await page.waitForFunction(n => n.scrollTop === 3 * n.clientHeight, {}, region);
    await page.waitForFunction(n => n.ariaCurrent === "true", {}, buttons[3]);
    const diff = await el.evaluate(n => {
      const map = n.querySelector("button").parentElement;
      return map.getBoundingClientRect().bottom - map.lastElementChild.getBoundingClientRect().bottom;
    });
    assert.ok(Math.abs(diff) < 1);
  } else assert.fail("Missing interaction check for " + slug);
  assert.equal(new URL(page.url()).pathname, card ? "/effects" : "/effects/" + slug);
  if (process.env.VERIFY_SHOTS && card && !mobile) {
    await wait(420);
    const stage = await el.evaluateHandle(n => n.closest(".demoStage"));
    await stage.screenshot({ path: `${process.env.VERIFY_SHOTS}/after-${slug}.png` });
  }
}

async function run(mobile) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(err.message));
  await page.setViewport(mobile ? { width: 360, height: 800, isMobile: true, hasTouch: true } : { width: 1280, height: 900 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: mobile ? "reduce" : "no-preference" }]);
  await page.evaluateOnNewDocument(small => {
    localStorage.setItem("fc-locale", small ? "zh" : "en");
    localStorage.setItem("fc-theme", small ? "light" : "dark");
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async text => { window.lastCopy = text; } } });
  }, mobile);
  const visit = async path => {
    await page.goto(new URL(path, base).href, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForSelector(mobile ? "html[lang^=zh] [data-stage-theme=light]" : "html[lang^=en] [data-stage-theme=dark]");
  };
  const click = selector => page.$eval(selector, n => n.click());
  const sliders = "section:has([data-preset]) input[type=range]";
  for (const card of [true, false]) {
    if (card) await visit("/effects?q=Effect+Atlas");
    for (const [slug, preset, key, value, duration] of demos) {
      if (process.argv.length > 2 && !process.argv.slice(2).includes(slug)) continue;
      console.log(mobile ? "mobile" : "desktop", card ? "card" : "detail", slug);
      if (!card) await visit("/effects/" + slug);
      await check(page, slug, mobile, card);
      if (card) continue;
      for (const theme of (mobile ? ["dark", "light"] : ["light", "dark"])) {
        await click(`[data-effect-preview] [role=group] button:nth-child(${theme === "dark" ? 1 : 2})`);
        await page.waitForSelector(`[data-stage-theme=${theme}] [data-demo="${slug}"]`);
        assert.equal(await page.$eval("html", n => n.dataset.theme), mobile ? "light" : "dark");
      }
      if (mobile) continue;
      const read = () => page.$$eval(sliders, nodes => nodes.map(n => n.valueAsNumber));
      const initial = await read();
      await click(`[data-preset=${preset}]`);
      await page.waitForFunction((k, v) => new URLSearchParams(location.search).get(k) === String(v), {}, key, value);
      await click("[data-share-status]");
      await page.waitForSelector("[data-share-status=shared]");
      const url = await page.evaluate(() => window.lastCopy);
      assert.deepEqual(Object.fromEntries(new URL(url).searchParams), {
        [key]: String(value), [slug === "scroll-refraction" ? "distance" : "duration"]: String(duration),
        stack: "react", lang: "en", variant: "full",
      });
      await click("#effect-output [role=tab]:last-child");
      const source = await page.$eval('#effect-output [id$="-panel-source"] pre', n => n.textContent);
      await click("#effect-output [data-copy-status]");
      await page.waitForSelector("#effect-output [data-copy-status=copied]");
      assert.ok(source.includes("export function ") && (await page.evaluate(() => window.lastCopy)).includes(source.trim()));
      await visit(url);
      await page.waitForFunction((s, v) => document.querySelector(s)?.valueAsNumber === v, {}, sliders, value);
      assert.deepEqual(await read(), [value, duration]);
      await click("section:has([data-preset]) h2 + button");
      await page.waitForSelector("[data-preset=default][aria-pressed=true]");
      assert.deepEqual(await read(), initial);
    }
  }
}
try {
  await run(false);
  await run(true);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
