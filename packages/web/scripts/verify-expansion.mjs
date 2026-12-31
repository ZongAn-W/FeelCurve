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
  "infinite-marquee",
  "pixel-dissolve",
  "ring-gallery",
  "hanging-badge",
  "spring-rope",
  "bubble-collisions",
  "expandable-bento-grid",
  "horizontal-scroll-gallery",
  "scroll-path-drawing",
  "page-wipe",
  "kanban-drag-drop",
  "icon-morph",
  "notification-bell",
  "paper-plane-send",
  "click-ripple",
  "bookmark-toggle",
  "exploded-card",
  "floating-drag-card",
  "card-shuffle",
  "shared-element-transition",
  "text-on-path",
  "falling-letters",
  "text-repulsion",
  "starfield-warp",
  "floating-bokeh",
  "animated-contours",
  "particle-vortex",
  "collapsible-sidebar",
  "raised-tab-bar",
  "floating-toolbar",
  "number-stepper",
  "password-visibility",
  "star-rating",
  "image-blinds",
  "vinyl-player",
  "hover-zoom",
  "scroll-story",
  "page-slide",
  "scroll-focus",
  "collapsing-header",
  "reading-progress-ring",
  "skeleton-to-content",
  "undo-delete",
  "bulk-action-bar",
];
const catalog = await (await fetch(base + "/catalog.json")).json();
assert.deepEqual(
  catalog.effects.map((e) => e.slug).filter((s) => slugs.includes(s)),
  slugs,
);
const browser = await puppeteer.launch({ headless: true, executablePath });
const errors = [];
const drags = new Set([
  "ring-gallery",
  "hanging-badge",
  "spring-rope",
  "bubble-collisions",
  "floating-drag-card",
  "kanban-drag-drop",
]);

async function exercise(page, slug, card) {
  const root = '[data-demo="' + slug + '"]';
  const stage =
    (card
      ? "html[lang^=zh] [data-stage-theme=light] "
      : "html[lang^=en] [data-effect-preview] [data-stage-theme=dark] ") + root;
  await page.goto(base + (card ? "/effects?q=" : "/effects/") + slug, {
    waitUntil: "domcontentloaded",
  });
  const demo = await page.waitForSelector(stage, { visible: true, timeout: 8000 });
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
  const scene = await demo.$("[data-scroll-scene]");
  if (scene) {
    if (!card) {
      await scene.evaluate((n) => (n.scrollTop = 200));
      await page.waitForFunction(
        (s) =>
          document.querySelector(s + " [data-scroll-scene] + div div div").style.transform ===
          "scaleX(0.5)",
        { timeout: 3000 },
        root,
      );
      if (slug === "scroll-path-drawing")
        assert.equal(
          await demo.$eval("[stroke-dashoffset]", (n) => n.getAttribute("stroke-dashoffset")),
          "0.5",
        );
      if (slug === "reading-progress-ring")
        assert.match(await demo.evaluate((n) => n.textContent), /50%/);
      const half = await scene.evaluate((n) => n.firstElementChild.innerHTML);
      await scene.evaluate((n) => (n.scrollTop = n.scrollHeight));
      await page.waitForFunction(
        (selector, old) =>
          document.querySelector(selector + " [data-scroll-scene]").firstElementChild.innerHTML !==
          old,
        { timeout: 3000 },
        root,
        half,
      );
      await scene.evaluate((n) => (n.scrollTop = 0));
      await page.waitForFunction(
        (s) =>
          document.querySelector(s + " [data-scroll-scene] + div div div").style.transform ===
          "scaleX(0)",
        { timeout: 3000 },
        root,
      );
    } else assert.ok(await scene.evaluate((n) => n.scrollHeight >= n.clientHeight));
  } else {
    const buttons = await demo.$$("button");
    const last = ["raised-tab-bar", "number-stepper", "star-rating"].includes(slug);
    const button = last ? buttons.at(-1) : buttons[0];
    assert.ok(button, "missing button");
    const before = await demo.evaluate((n) => n.innerHTML);
    if (drags.has(slug)) {
      const initial = await button.evaluate((n) => n.ariaLabel);
      const drag = async (cancel) => {
        const r = await button.boundingBox();
        const x = r.x + r.width / 2,
          y = r.y + r.height / 2;
        const dx = slug === "kanban-drag-drop" ? r.width : 54;
        const dy = slug === "spring-rope" ? 36 : 8;
        const start = await demo.evaluate((n) => n.innerHTML);
        if (card) await page.touchscreen.touchStart(x, y);
        else {
          await page.mouse.move(x, y);
          await page.mouse.down();
        }
        try {
          if (card) await page.touchscreen.touchMove(x + dx, y + dy);
          else await page.mouse.move(x + dx, y + dy, { steps: 4 });
          await wait(80);
          assert.notEqual(await demo.evaluate((n) => n.innerHTML), start, "drag did not move");
          if (cancel) await page.keyboard.press("Escape");
        } finally {
          if (card) await page.touchscreen.touchEnd();
          else await page.mouse.up();
        }
        await wait(cancel ? 420 : 80);
      };
      if (slug === "kanban-drag-drop") {
        await drag(true);
        assert.equal(await button.evaluate((n) => n.ariaLabel), initial, "cancel changed columns");
      }
      await drag(false);
      if (slug === "kanban-drag-drop" || slug === "ring-gallery")
        assert.notEqual(await button.evaluate((n) => n.ariaLabel), initial, "drop did not commit");
    } else {
      if (card) await button.tap();
      else {
        await button.focus();
        await page.keyboard.press("Enter");
      }
      await wait(slug === "card-shuffle" || slug === "page-wipe" ? 420 : 60);
      const changed = await demo.evaluate(
        (n, old) => n.innerHTML !== old || n.getAnimations({ subtree: true }).length > 0,
        before,
      );
      assert.ok(changed, "no visible response");
      if (slug === "pixel-dissolve") {
        await button.press("Enter");
        await page.waitForFunction(n => n.ariaPressed === "false" &&
          n.getAnimations({subtree:true}).length === 0 &&
          getComputedStyle(n.children[1]).visibility === "visible", {timeout:2500}, button);
      }
      if (slug === "shared-element-transition") {
        const cover = await button.$("[data-cover]");
        assert.equal(await button.evaluate(n => n.ariaExpanded), "true");
        await button.press("Escape");
        await page.waitForFunction(n => n.ariaExpanded === "false", {}, button);
        assert.ok(await button.evaluate((n, image) =>
          n === document.activeElement && n.querySelector("[data-cover]") === image, cover));
      }
      if (slug === "password-visibility") {
        assert.equal(await button.evaluate(n => n.ariaPressed), "true");
        const timer = await demo.$('[role="timer"]');
        const initialText = await timer.evaluate(n => n.textContent);
        await page.waitForFunction((n, text) => n.textContent !== text, { timeout: 2500 }, timer, initialText);
        assert.equal(await button.evaluate(n => n.ariaPressed), "true");
        await button.focus();
        await page.keyboard.press("Escape");
        await page.waitForFunction(n => n.ariaPressed === "false", { timeout: 2000 }, button);
        assert.equal(await demo.$(".sr-only:not(:empty)"), null);
      }
      if (slug === "number-stepper") {
        assert.equal(await demo.$eval("output", (n) => n.textContent), "6");
        for (const [key, result] of [
          [buttons[0], "0"],
          [button, "99"],
        ]) {
          await key.evaluate((node) => {
            for (let i = 0; i < 105; i++) node.click();
          });
          await wait(100);
          assert.equal(await demo.$eval("output", (n) => n.textContent), result);
          assert.ok(await key.evaluate((n) => n.disabled));
        }
      }
      if (
        [
          "starfield-warp",
          "animated-contours",
          "floating-bokeh",
          "particle-vortex",
          "text-on-path",
          "infinite-marquee",
        ].includes(slug)
      ) {
        assert.equal(await button.evaluate((n) => n.ariaPressed), "true");
        await wait(80);
        const stopped = await button.evaluate((n) => n.innerHTML);
        await wait(100);
        assert.ok(
          await button.evaluate((n, h) => n.innerHTML === h, stopped),
          "clock still running",
        );
      }
      if (slug === "star-rating") {
        assert.equal(await button.evaluate((n) => n.ariaPressed), "true");
        if (!card) {
          await button.press("ArrowLeft");
          await page.waitForFunction(n => n.ariaPressed === "mixed", {}, button);
          assert.match(await demo.$eval("output", n => n.textContent), /4\.5/);
          await button.press("ArrowRight");
          await page.waitForFunction(n => n.ariaPressed === "true", {}, button);
          assert.match(await demo.$eval("output", n => n.textContent), /5\.0/);
        }
      }
      if (slug === "bookmark-toggle" || slug === "vinyl-player") {
        assert.equal(await button.evaluate(n => n.ariaPressed), "true");
        await button.press("Space");
        await page.waitForFunction(n => n.ariaPressed === "false", {}, button);
        if (slug === "vinyl-player" && !card) {
          await wait(600);
          const clock = await button.evaluate(n => n.innerText);
          for (let i = 0; i < 4; i++) await button.press("ArrowRight");
          await page.waitForFunction((n, old) => n.innerText !== old, {}, button, clock);
          assert.equal(await button.evaluate(n => n.ariaPressed), "false");
        }
      }
      if (slug === "bulk-action-bar")
        assert.match(await demo.$eval("output", (n) => n.textContent), /1/);
      if (slug === "undo-delete") {
        assert.match(await button.evaluate((n) => n.textContent), /Undo|撤销/);
        await button.evaluate((n) => n.click());
        await wait(50);
        assert.match(await button.evaluate((n) => n.textContent), /Delete|删除/);
      }
    }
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
  }
}
async function check(card) {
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
    localStorage.setItem("fc-locale", small ? "zh" : "en");
    localStorage.setItem("fc-theme", small ? "light" : "dark");
  }, card);
  for (const slug of slugs) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(slug)) continue;
    try {
      await exercise(page, slug, card);
      console.log(card ? "CARD" : "DETAIL", slug);
    } catch (err) {
      const issue = [slug, card ? "card" : "detail", err.message.slice(0, 200)].join(" ");
      console.error("FAIL", issue);
      errors.push(issue);
    }
  }
  await context.close();
}
try {
  await Promise.all([check(false), check(true)]);
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
