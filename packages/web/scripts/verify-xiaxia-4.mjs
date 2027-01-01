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
].find((p) => p && existsSync(p));
const slugs = [
  "folding-breadcrumb",
  "date-range-picker",
  "time-adjuster",
  "file-dropzone",
  "status-badges",
  "sortable-table",
  "folder-tree",
  "split-resizer",
  "shortcut-recorder",
  "split-save",
  "period-bars",
  "command-palette",
  "light-pad",
  "revision-diff",
  "gantt-schedule",
  "comment-feed",
  "radar-profile",
  "waveform-seek",
  "multi-select-menu",
  "event-timeline",
  "uptime-history",
  "page-jump",
  "transfer-list",
  "gallery-lightbox",
  "rating-distribution",
  "avatar-group",
  "reply-thread",
  "unit-converter",
  "multi-step-form",
  "permission-matrix",
  "storage-quota",
  "highlight-search",
  "empty-library",
  "scene-presets",
  "composition-grid",
  "edge-dock",
  "view-flip",
  "hold-to-like",
  "aperture-control",
  "sunrise-clock",
  "radar-sweep",
  "mute-memory",
  "decibel-meter",
  "gaze-tracking",
  "type-pressure",
];
const catalog = await (await fetch(base + "/catalog.json")).json();
assert.deepEqual(
  catalog.effects.map((e) => e.slug).filter((s) => slugs.includes(s)),
  slugs,
);
const browser = await puppeteer.launch({ headless: true, executablePath });
const errors = [];
async function exercise(page, slug, card) {
  const root = '[data-demo="' + slug + '"]';
  const stage =
    (card
      ? "html[lang^=zh] [data-stage-theme=light] "
      : "html[lang^=en] [data-effect-preview] [data-stage-theme=dark] ") + root;
  await page.goto(base + (card ? "/effects?q=" : "/effects/") + slug, {
    waitUntil: "domcontentloaded",
  });
  const demo = await page.waitForSelector(stage, { visible: true, timeout: 16000 });
  await demo.evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.evaluate(() => document.fonts.ready);
  await wait(120);
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "page overflow",
  );
  if (process.env.VERIFY_SHOTS)
    await demo.screenshot({
      path: process.env.VERIFY_SHOTS + "/" + (card ? "card-" : "") + slug + ".png",
    });
  const button = async (index = 0) => (await demo.$$("button"))[index];
  const tap = async (index = 0) => {
    const node = await button(index);
    assert.ok(node, "missing button " + index);
    await node.focus();
    await page.keyboard.press("Enter");
    await wait(40);
  };
  const output = async () =>
    demo.$$eval("output", (nodes) => nodes.map((n) => n.textContent).join(" "));
  const match = async (pattern) => assert.match(await output(), pattern);
  const pressed = async (index = 0) =>
    assert.equal(
      await (await button(index)).evaluate((n) => n.getAttribute("aria-pressed")),
      "true",
    );
  const type = async (value, index = 0) => {
    const input = (await demo.$$("input"))[index];
    await input.focus();
    await page.keyboard.down("Control");
    await page.keyboard.press("a");
    await page.keyboard.up("Control");
    await page.keyboard.type(value);
  };
  const range = async (key) => {
    await (await demo.$("input")).focus();
    await page.keyboard.press(key);
    await wait(35);
  };
  const clickPoint = async () => {
    const b = await (await button()).boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const drag = async (x, y, cancel = false) => {
    const [cx, cy] = await clickPoint();
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + x, cy + y, { steps: 4 });
    if (cancel) await page.keyboard.press("Escape");
    await page.mouse.up();
    await wait(50);
  };
  const content = () => demo.evaluate((n) => n.textContent);
  switch (slug) {
    case "folding-breadcrumb":
      await tap(1);
      await page.keyboard.press("Escape");
      assert.equal((await demo.$$("button")).length, 4);
      await tap(1);
      await tap(3);
      assert.equal((await demo.$$("button")).length, 3);
      break;
    case "date-range-picker":
      await tap(6);
      await tap(2);
      await match(/5/);
      assert.equal((await demo.$$("[aria-pressed=true]")).length, 5);
      await tap(8);
      await tap(5);
      await match(/^4/);
      assert.equal((await demo.$$("[aria-pressed=true]")).length, 4);
      await tap(13);
      await page.keyboard.press("ArrowUp");
      await match(/^8/);
      await page.keyboard.press("Escape");
      await match(/^4/);
      break;
    case "time-adjuster":
      await tap(2);
      await match(/07 00/);
      await tap(3);
      await match(/07 55/);
      await (await demo.$("[role=spinbutton]")).focus();
      await page.keyboard.press("End");
      await match(/23 55/);
      await page.keyboard.press("ArrowUp");
      await match(/00 55/);
      break;
    case "file-dropzone":
      await tap();
      await tap();
      await tap(1);
      await match(/^sample-1.png$/);
      break;
    case "status-badges":
      await tap(1);
      await tap(1);
      await match(/复核|Review/);
      break;
    case "sortable-table":
      await tap(1);
      await tap(1);
      assert.match(await content(), /C, A, B/);
      break;
    case "folder-tree":
      await tap(2);
      await tap();
      await tap();
      await pressed(2);
      break;
    case "split-resizer":
      await range("End");
      assert.match(await content(), /80%20%/);
      await range("Home");
      assert.match(await content(), /20%80%/);
      break;
    case "shortcut-recorder":
      await tap();
      await page.keyboard.down("Shift");
      await match(/^Shift$/);
      await page.keyboard.press("m");
      await page.keyboard.up("Shift");
      await match(/Shift \+ M/);
      await tap();
      await page.keyboard.press("Escape");
      await match(/Shift \+ M/);
      break;
    case "split-save":
      await tap(1);
      await page.keyboard.press("Escape");
      await match(/0/);
      await tap(1);
      await tap(2);
      await match(/1/);
      break;
    case "period-bars":
      await tap(1);
      await match(/28/);
      assert.match(await content(), /W6/);
      await tap(2);
      await match(/36/);
      await tap(5);
      await pressed(5);
      await tap();
      await match(/21/);
      break;
    case "command-palette":
      await type("zzz");
      await page.keyboard.press("Enter");
      await match(/^0$/);
      await page.keyboard.press("Escape");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await match(/✓.*(打开|Open)/);
      break;
    case "light-pad":
      await drag(40, 20, true);
      await match(/4600K.*50%/);
      await (await button()).focus();
      await page.keyboard.press("ArrowRight");
      await match(/4638K/);
      break;
    case "revision-diff":
      await tap(1);
      await pressed(1);
      await page.waitForFunction(
        (selector) => {
          const node = document.querySelector(selector);
          return node.querySelector("ins").offsetWidth > node.clientWidth * 0.35;
        }, { timeout: 2000 }, root,
      );
      await tap();
      assert.ok(await demo.$("del"));
      assert.ok(await demo.$("ins"));
      break;
    case "gantt-schedule":
      await tap(1);
      await match(/06\/02.*06\/04/);
      assert.equal(await (await button(1)).evaluate((n) => n.style.width), "60%");
      await page.keyboard.press("ArrowRight");
      await match(/06\/03.*06\/05/);
      await tap(3);
      await match(/06\/02.*06\/04/);
      await (await button(0)).focus();
      await page.keyboard.press("ArrowLeft");
      await match(/06\/01.*06\/02/);
      assert.ok(await (await button(0)).evaluate((n) => !n.previousElementSibling));
      break;
    case "comment-feed":
      await type(" ");
      await page.keyboard.press("Enter");
      await match(/0/);
      await type("Hello");
      await page.keyboard.press("Enter");
      await match(/1/);
      assert.match(await content(), /Hello/);
      break;
    case "radar-profile":
      await match(/80%/);
      await tap(1);
      await match(/40%/);
      await tap(2);
      await match(/96%/);
      assert.ok(await demo.$("svg path[stroke-dasharray]"));
      break;
    case "waveform-seek":
      await page.bringToFront();
      await range("Home");
      await range("ArrowRight");
      await match(/^1%/);
      await tap();
      await page.waitForFunction(
        (s) => document.querySelector(s + " output")?.textContent !== "1%",
        { timeout: 3000 },
        root,
      );
      if (!card) await tap();
      assert.notEqual(await output(), "1%");
      const progress = await output();
      await wait(120);
      assert.equal(await output(), progress);
      break;
    case "multi-select-menu":
      await tap();
      const boxes = await demo.$$("input");
      for (const i of [0, 1, 0]) await boxes[i].evaluate((n) => n.click());
      await tap();
      assert.match(await content(), /1/);
      break;
    case "event-timeline":
      await tap(2);
      await tap(1);
      await match(/运输中|transit/);
      break;
    case "uptime-history":
      await match(/98%/);
      await tap(1);
      await match(/76%/);
      break;
    case "page-jump":
      await type("15");
      await page.keyboard.press("Enter");
      await match(/^12/);
      await type("0");
      await page.keyboard.press("Enter");
      await match(/^1 /);
      // The track runs through the center of every tick. Exercise actual hit testing.
      if (card) await (await button(7)).tap();
      else await (await button(7)).click();
      await page.waitForFunction(
        (selector) => document.querySelector(selector + " output")?.textContent.startsWith("6 "),
        { timeout: 2000 }, root,
      );
      await match(/^6 /);
      break;
    case "transfer-list": {
      await tap();
      await tap(1);
      await tap(3);
      const team = () => demo.$$eval("[data-side='1']", nodes => nodes.map(n => n.dataset.member));
      assert.deepEqual(await team(), ["0", "1"]);
      await tap();
      await tap(4);
      assert.deepEqual(await team(), ["1"]);
      break;
    }
    case "gallery-lightbox":
      await tap();
      await page.waitForSelector(root + " dialog[open]");
      await tap();
      await pressed();
      await tap(1);
      assert.equal(await (await button()).evaluate(n => n.ariaPressed), "false");
      await match(/^3/);
      await tap(2);
      await match(/^1/);
      await page.keyboard.press("Escape");
      await page.waitForFunction(s => document.querySelector(s + " [aria-haspopup=dialog]") === document.activeElement, {}, root);
      assert.equal((await demo.$$("button")).length, 1);
      break;
    case "rating-distribution":
      await tap();
      await match(/10.*50%/);
      assert.match(await content(), /开箱就能用|Great out of the box/);
      await tap();
      await match(/20/);
      break;
    case "avatar-group":
      await (await button()).focus();
      await page.keyboard.press("ArrowLeft");
      await pressed(3);
      break;
    case "reply-thread":
      await type("Reply");
      await page.keyboard.press("Enter");
      await tap();
      await tap();
      assert.match(await content(), /2.*Reply/);
      break;
    case "unit-converter":
      await type("25.4");
      assert.equal(await demo.$$eval("input", (els) => els[1].value), "10");
      await type("2", 1);
      assert.equal(await demo.$eval("input", (n) => n.value), "5.08");
      await type("0", 1);
      await page.keyboard.press("Backspace");
      assert.deepEqual(await demo.$$eval("input", nodes => nodes.map(n => n.value)), ["", ""]);
      break;
    case "multi-step-form":
      await tap(3);
      await tap(1);
      await tap(3);
      await match(/3 \/ 3/);
      await tap();
      await pressed(1);
      break;
    case "permission-matrix":
      await tap();
      await match(/2 \/ 4/);
      await tap();
      await match(/0 \/ 4/);
      await tap(2);
      assert.equal(await (await button()).evaluate(n => n.ariaPressed), "mixed");
      break;
    case "storage-quota":
      await tap(2);
      await match(/30GB/);
      assert.ok(await (await button(4)).evaluate(n => n.disabled));
      await tap(0);
      for (let i = 0; i < 6; i++) await tap(4);
      await match(/75GB/);
      assert.ok(await (await button(4)).evaluate(n => n.disabled));
      await tap(2);
      await match(/\D0GB/);
      await tap(5);
      await match(/45GB/);
      break;
    case "highlight-search":
      await type(".");
      await match(card ? /^0$/ : /^2$/);
      await type(card ? "光" : "light");
      await match(/^2$/);
      break;
    case "empty-library":
      await tap();
      await match(/2/);
      await tap();
      await match(/暂无|No files/);
      break;
    case "scene-presets":
      await tap(1);
      assert.equal(await demo.$eval("svg g[style*='animation-name']", n => n.style.animationPlayState), "paused");
      await tap(2);
      await match(/自定义|Custom/);
      await tap(1);
      await match(/夜间|Night/);
      break;
    case "composition-grid":
      await tap();
      await tap(1);
      assert.match(await content(), /1:1.*(黄金|Golden)/);
      await (await demo.$("[role=slider]")).press("End");
      await page.waitForSelector(root + " [aria-valuenow='100']");
      break;
    case "edge-dock":
      await drag(150, 0, true);
      assert.equal(await demo.$eval("button", (n) => n.getAttribute("aria-pressed")), "false");
      await drag(150, 0);
      await pressed();
      break;
    case "view-flip":
      await tap();
      await pressed();
      await tap();
      assert.match(await content(), /网格|Grid/);
      break;
    case "hold-to-like":
      await (await button()).focus();
      await page.keyboard.down("Space");
      await page.waitForFunction(
        (s) => Number(document.querySelector(s + " output")?.textContent) >= 3,
        { timeout: 3000 },
        root,
      );
      await page.keyboard.up("Space");
      const count = Number(await output());
      assert.ok(count >= 3);
      await wait(340);
      assert.equal(Number(await output()), count);
      await page.keyboard.down("Space");
      await page.keyboard.press("Escape");
      await page.keyboard.up("Space");
      await wait(340);
      assert.equal(Number(await output()), count + 1);
      await page.keyboard.down("Space");
      await demo.$eval("button", (n) => n.blur());
      await page.keyboard.up("Space");
      await wait(340);
      assert.equal(Number(await output()), count + 2);
      break;
    case "aperture-control":
      await range("Home");
      assert.match(await content(), /f\/2/);
      await range("End");
      assert.match(await content(), /f\/8/);
      break;
    case "sunrise-clock":
      await drag(0, -40, true);
      await match(/07:/);
      await drag(0, -90);
      await match(/12:/);
      break;
    case "radar-sweep":
      await page.bringToFront();
      const beam = () => demo.$eval("button span", (n) => n.style.background);
      const first = await beam();
      if (!card) {
        await page.waitForFunction(
          (s, start) => document.querySelector(s + " button span").style.background !== start,
          { timeout: 3000 },
          root,
          first,
        );
      }
      await tap();
      await wait(90);
      const second = await beam();
      assert.notEqual(first, second);
      await wait(110);
      assert.equal(second, await beam());
      break;
    case "mute-memory":
      await tap();
      await match(/^0%/);
      await tap();
      await match(/^60%/);
      await range("ArrowRight");
      await tap();
      assert.match(await content(), /恢复到 61%|Restore to 61%/);
      await tap();
      await match(/^61%/);
      break;
    case "decibel-meter":
      await range("End");
      for (let i = 0; i < 6; i++) await range("ArrowLeft");
      await match(/● 0dB/);
      await range("ArrowLeft");
      await match(/^-1dB/);
      break;
    case "gaze-tracking":
    case "type-pressure":
      const transforms = () =>
        demo.$$eval("button span", (els) => els.map((n) => n.style.transform));
      await page.mouse.move(0, 0);
      const before = await transforms();
      const [x, y] = await clickPoint();
      await page.mouse.move(x + 60, y + 8);
      await wait(40);
      assert.notDeepEqual(await transforms(), before);
      await page.mouse.move(0, 0);
      await wait(40);
      assert.deepEqual(await transforms(), before);
      break;
    default:
      assert.fail("No interaction check for " + slug);
  }

  assert.equal(new URL(page.url()).pathname, card ? "/effects" : "/effects/" + slug);
  if (!card) {
    for (const [index, theme] of [
      [2, "light"],
      [1, "dark"],
    ]) {
      await page.$eval("[data-effect-preview] [role=group] button:nth-child(" + index + ")", (n) =>
        n.click(),
      );
      await page.waitForSelector("[data-stage-theme=" + theme + "] " + root, { timeout: 3000 });
      assert.equal(await page.$eval("html", (n) => n.dataset.theme), "dark");
    }
    const { params, presets } = catalog.effects.find((effect) => effect.slug === slug);
    const sliders = "section:has([data-preset]) input[type=range]";
    const click = (selector) => page.$eval(selector, (el) => el.click());
    await click("[data-preset=relaxed], [data-preset=slow]");
    await page.focus(sliders);
    await page.keyboard.press("End");
    const expected = { ...presets.find(p => ["relaxed", "slow"].includes(p.id)).params, [params[0].key]: params[0].max };
    await page.waitForFunction(
      (key, value) => new URLSearchParams(location.search).get(key) === String(value),
      { timeout: 3000 },
      params[0].key,
      params[0].max,
    );
    await click("[data-share-status]");
    await page.waitForSelector("[data-share-status=shared]", { timeout: 3000 });
    const url = await page.evaluate(() => window.lastCopy);
    assert.deepEqual(Object.fromEntries(new URL(url).searchParams), {
      ...Object.fromEntries(params.filter(p => expected[p.key] !== p.default).map(p => [p.key, String(expected[p.key])])),
      stack: "react",
      lang: "en",
      variant: "full",
    });
    await click("#effect-output [role=tab]:last-child");
    const source = await page.$eval(
      '#effect-output [id$="-panel-source"] pre',
      (n) => n.textContent,
    );
    const component = slug
      .split("-")
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join("");
    assert.ok(source.includes("export function " + component + "("));
    await click("#effect-output [data-copy-status]");
    await page.waitForSelector("#effect-output [data-copy-status=copied]", { timeout: 3000 });
    assert.ok((await page.evaluate(() => window.lastCopy)).includes(source.trim()));
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      (s, v) => document.querySelector(s)?.valueAsNumber === v,
      { timeout: 5000 },
      sliders,
      params[0].max,
    );
    const values = () => page.$$eval(sliders, (nodes) => nodes.map((n) => n.valueAsNumber));
    assert.deepEqual(await values(), params.map(p => expected[p.key]));
    await click("section:has([data-preset]) h2 + button");
    await page.waitForSelector("[data-preset=default][aria-pressed=true]", { timeout: 3000 });
    assert.deepEqual(
      await values(),
      params.map((p) => p.default),
    );
  }
}
async function check(card, parity) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  page.on("pageerror", (err) => errors.push(err.message));
  await page.setViewport(
    card
      ? { width: 360, height: 800, isMobile: true, hasTouch: true }
      : { width: 1280, height: 900 },
  );
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: card ? "reduce" : "no-preference" },
  ]);
  await page.evaluateOnNewDocument((small) => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (value) => {
          window.lastCopy = value;
        },
      },
    });
    localStorage.setItem("fc-locale", small ? "zh" : "en");
    localStorage.setItem("fc-theme", small ? "light" : "dark");
  }, card);
  for (const [index, slug] of slugs.entries()) {
    if (index % 2 !== parity) continue;
    if (process.argv.length > 2 && !process.argv.slice(2).includes(slug)) continue;
    try {
      await exercise(page, slug, card);
      console.log(card ? "CARD" : "DETAIL", slug);
    } catch (err) {
      const issue = [slug, card ? "card" : "detail", err.stack.slice(0, 480)].join(" ");
      console.error("FAIL", issue);
      errors.push(issue);
    }
  }
  await context.close();
}
try {
  await Promise.all([check(false, 0), check(false, 1), check(true, 0), check(true, 1)]);
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
