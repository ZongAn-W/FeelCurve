import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import puppeteer from "puppeteer-core";

// Run against a local dev or preview server, for example:
//   VERIFY_BASE=http://127.0.0.1:3000 node packages/web/scripts/verify-polish.mjs
const base = new URL(process.env.VERIFY_BASE ?? "http://127.0.0.1:3000").origin;
assert.ok(
  ["localhost", "127.0.0.1"].includes(new URL(base).hostname),
  "verify-polish only runs against a local FeelCurve server",
);

const slugs = [
  "spring-bottom-sheet",
  "reorder-list",
  "accordion",
  "spring-carousel",
  "copy-confirmation",
];
const componentNames = {
  "spring-bottom-sheet": "SpringBottomSheet",
  "reorder-list": "ReorderList",
  accordion: "Accordion",
  "spring-carousel": "SpringCarousel",
  "copy-confirmation": "CopyConfirmation",
};

const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((candidate) => candidate && existsSync(candidate));
assert.ok(executablePath, "Set CHROME_PATH to a Chromium browser");

const browser = await puppeteer.launch({ headless: true, executablePath });
const errors = [];
const pageErrors = [];
const page = await browser.newPage();
const mobile = { width: 390, height: 844, hasTouch: true, isMobile: true };
const desktop = { width: 1366, height: 900 };
const range = "section:has([data-preset]) input[type=range]";
const selected = "[data-preset=default][aria-pressed=true]";

const watch = (target) => {
  target.setDefaultTimeout(12000);
  target.on("pageerror", (error) => pageErrors.push(error.message));
  target.on("console", (message) => {
    if (/hydration|hydrating/i.test(message.text())) {
      pageErrors.push(message.text());
    }
  });
};
watch(page);

const attr = (selector, name) =>
  page.$eval(selector, (element, key) => element.getAttribute(key), name);
const text = (selector) =>
  page.$eval(selector, (element) => element.textContent.trim());
const click = (selector) => page.$eval(selector, (element) => element.click());
const active = (selector) =>
  page.$eval(selector, (element) => document.activeElement === element);
const key = async (selector, name) => {
  await page.focus(selector);
  await page.keyboard.press(name);
};
const center = async (selector) => {
  const node = await page.waitForSelector(selector, { visible: true });
  await node.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  return node.boundingBox();
};
const waitForAttribute = (selector, name, value, timeout = 12000) =>
  page.waitForFunction(
    (target, key, expected) =>
      document.querySelector(target)?.getAttribute(key) === expected,
    { timeout },
    selector,
    name,
    value,
  );

const touchDrag = async (selector, dx, dy, { escape = false } = {}) => {
  const box = await center(selector);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.touchscreen.touchStart(x, y);
  for (let i = 1; i <= 8; i += 1) {
    await wait(18);
    await page.touchscreen.touchMove(x + (dx * i) / 8, y + (dy * i) / 8);
  }
  await wait(220);
  if (escape) await page.keyboard.press("Escape");
  await page.touchscreen.touchEnd();
  await wait(120);
};

const mouseDrag = async (selector, dx, dy, { escape = false } = {}) => {
  const box = await center(selector);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i += 1) {
    await wait(16);
    await page.mouse.move(x + (dx * i) / 8, y + (dy * i) / 8);
  }
  await wait(220);
  if (escape) await page.keyboard.press("Escape");
  await page.mouse.up();
  await wait(180);
};

const accordionStates = (root) =>
  page.$$eval(`${root} [data-accordion-item] button[aria-expanded]`, (items) =>
    items.map((item) => item.getAttribute("aria-expanded")),
  );

const accordionPanels = (root) =>
  page.$$eval(`${root} [role="region"]`, (panels) =>
    panels.map((panel) => ({
      hidden: panel.getAttribute("aria-hidden"),
      height: Math.round(panel.getBoundingClientRect().height),
    })),
  );

const trackOrder = (root) =>
  page.$$eval(`${root} [data-track]`, (rows) =>
    rows.map((row) => Number(row.dataset.track)),
  );

const copyState = (root) =>
  page.$eval(`${root} [data-copy-state]`, (element) =>
    element.getAttribute("data-copy-state"),
  );
const waitForCopyState = (root, state, timeout = 12000) =>
  page.waitForFunction(
    (target, expected) =>
      document
        .querySelector(`${target} [data-copy-state]`)
        ?.getAttribute("data-copy-state") === expected,
    { timeout },
    root,
    state,
  );

const carouselIndex = (selector) =>
  page.$eval(selector, (region) => {
    const current = region.querySelector('button[aria-current="true"]');
    if (!current) throw new Error("carousel should mark the active dot");
    return (
      [...current.parentElement.querySelectorAll("button")].indexOf(current) + 1
    );
  });

const carouselStep = (selector) =>
  page.$eval(selector, (region) => {
    const slide = region.querySelector("article");
    const track = region.querySelector(".will-change-transform");
    const style = getComputedStyle(track);
    return (
      slide.getBoundingClientRect().width +
      (parseFloat(style.columnGap) || parseFloat(style.gap) || 0)
    );
  });

async function exerciseSheet(root, card) {
  const sheet = `${root} [data-stop]`;
  const handle = `${sheet} [role="slider"]`;
  const stop = () => attr(sheet, "data-stop");
  assert.equal(await stop(), "2");
  if (card) {
    await page.tap(`${sheet} button[aria-pressed]:nth-of-type(2)`);
    await wait(80);
    assert.equal(
      await attr(`${sheet} button[aria-pressed]:nth-of-type(2)`, "aria-pressed"),
      "true",
    );
    await page.tap(`${sheet} button[aria-pressed]:nth-of-type(1)`);
    assert.equal(
      await attr(`${sheet} button[aria-pressed]:nth-of-type(1)`, "aria-pressed"),
      "true",
    );
    await touchDrag(handle, 0, 55);
    assert.equal(await stop(), "1");
    await touchDrag(handle, 0, -55);
    assert.equal(await stop(), "2");
    return;
  }

  await key(handle, "Home");
  await wait(500);
  assert.equal(await stop(), "0");
  assert.equal(await attr(handle, "aria-valuenow"), "1");
  await key(handle, "ArrowUp");
  await wait(500);
  assert.equal(await stop(), "1");
  assert.equal(await attr(handle, "aria-valuenow"), "2");
  await key(handle, "End");
  await wait(500);
  assert.equal(await stop(), "2");
  await key(handle, "Home");
  await wait(500);
  assert.equal(await stop(), "0");
  await mouseDrag(handle, 0, -50);
  await wait(250);
  const opened = Number(await stop());
  assert.ok(opened >= 1, `sheet drag should open at least one stop, got ${opened}`);
  const beforeCancel = await stop();
  await mouseDrag(handle, 0, -60, { escape: true });
  await wait(150);
  assert.equal(await stop(), beforeCancel, "Escape should restore the sheet stop");
}

async function exerciseAccordion(root, card) {
  const trigger = (index) => `${root} [data-accordion-item="${index}"] button`;
  const settle = () => wait(card ? 40 : 450);
  assert.deepEqual(await accordionStates(root), ["true", "false", "false"]);

  if (card) await page.tap(trigger(1));
  else await click(trigger(1));
  await settle();
  assert.deepEqual(await accordionStates(root), ["false", "true", "false"]);
  let panels = await accordionPanels(root);
  assert.equal(panels[1].hidden, "false");
  assert.ok(panels[1].height > 0, "open panel should have height");
  assert.equal(panels[0].height, 0);
  assert.equal(panels[2].height, 0);

  // Two quick selections must settle on only the last chosen item.
  if (card) {
    await page.tap(trigger(2));
    await wait(18);
    await page.tap(trigger(1));
  } else {
    await click(trigger(2));
    await wait(25);
    await click(trigger(1));
  }
  await wait(card ? 60 : 30);
  await settle();
  assert.deepEqual(await accordionStates(root), ["false", "true", "false"]);
  panels = await accordionPanels(root);
  assert.deepEqual(
    panels.map((panel) => panel.hidden),
    ["true", "false", "true"],
  );
  assert.equal(panels[0].height, 0);
  assert.ok(panels[1].height > 0);
  assert.equal(panels[2].height, 0);

  // Re-selecting the open item closes it, and another item can open afterward.
  if (card) await page.tap(trigger(1));
  else await click(trigger(1));
  await settle();
  assert.deepEqual(await accordionStates(root), ["false", "false", "false"]);
  panels = await accordionPanels(root);
  assert.ok(panels.every((panel) => panel.height === 0));

  if (card) await page.tap(trigger(0));
  else await click(trigger(0));
  await settle();
  assert.deepEqual(await accordionStates(root), ["true", "false", "false"]);
  panels = await accordionPanels(root);
  assert.ok(panels[0].height > 0);
  assert.equal(panels[1].height, 0);
  assert.equal(panels[2].height, 0);
}

async function exerciseReorder(root, card) {
  const handle = (item) => `${root} [data-track="${item}"] button`;
  const announcement = () => text(`${root} [aria-live="polite"]`);
  const step = await page.$$eval(`${root} [data-track]`, (rows) => {
    const byTrack = new Map(
      rows.map((row) => [row.dataset.track, row.getBoundingClientRect().top]),
    );
    return byTrack.get("1") - byTrack.get("0");
  });
  assert.deepEqual(await trackOrder(root), [0, 1, 2, 3]);

  if (card) {
    assert.equal(
      await page.$eval(`${root} [data-track="0"]`, (row) => row.style.transition),
      "none",
    );
    await touchDrag(handle(0), 0, step + 6);
    assert.deepEqual(await trackOrder(root), [1, 0, 2, 3]);
    assert.match(await announcement(), /晨间咖啡 已移到第 2 位，共 4 位/);
    const beforeCancel = await trackOrder(root);
    await touchDrag(handle(1), 0, step + 6, { escape: true });
    assert.deepEqual(await trackOrder(root), beforeCancel);
    return;
  }

  await key(handle(0), "ArrowDown");
  await wait(80);
  assert.deepEqual(await trackOrder(root), [1, 0, 2, 3]);
  assert.match(await announcement(), /Morning coffee moved to position 2 of 4/);
  await key(handle(0), "ArrowUp");
  await wait(80);
  assert.deepEqual(await trackOrder(root), [0, 1, 2, 3]);

  await mouseDrag(handle(0), 0, step * 2 + 8);
  await wait(220);
  assert.deepEqual(await trackOrder(root), [1, 2, 0, 3]);
  assert.match(await announcement(), /Morning coffee moved to position 3 of 4/);
  const beforeCancel = await trackOrder(root);
  await mouseDrag(handle(1), 0, step + 6, { escape: true });
  assert.deepEqual(await trackOrder(root), beforeCancel);
}

async function exerciseCarousel(root, card) {
  const carousel = `${root} [role="region"]`;
  const index = () => carouselIndex(carousel);
  const step = await carouselStep(carousel);
  assert.ok(step > 80, `unexpected carousel step: ${step}`);
  assert.equal(await index(), 1);

  if (card) {
    assert.equal(
      await page.$eval(`${carousel} article`, (slide) => slide.style.transition),
      "none",
    );
    await touchDrag(carousel, -step * 0.8, 0);
    assert.equal(await index(), 2);
    await touchDrag(carousel, step * 0.8, 0);
    assert.equal(await index(), 1);
    await touchDrag(carousel, step * 0.8, 0);
    assert.equal(await index(), 1, "dragging past the first card should stay on it");
    await page.tap(`${carousel} button[aria-label^="查看第 3 张"]`);
    await wait(100);
    assert.equal(await index(), 3);
    await page.tap(`${carousel} [aria-label="上一张卡片"]`);
    await wait(100);
    assert.equal(await index(), 2);
    await page.tap(`${carousel} [aria-label="下一张卡片"]`);
    await wait(100);
    assert.equal(await index(), 3);
    return;
  }

  await click(`${carousel} [aria-label="Next card"]`);
  await wait(80);
  assert.equal(await index(), 2);
  await page.focus(carousel);
  await page.keyboard.press("ArrowRight");
  await wait(80);
  assert.equal(await index(), 3);
  await page.keyboard.press("ArrowLeft");
  await wait(80);
  assert.equal(await index(), 2);

  await mouseDrag(carousel, -step * 0.8, 0, { escape: true });
  assert.equal(await index(), 2, "Escape should cancel a carousel drag");
  const transformBefore = await page.$eval(
    `${carousel} .will-change-transform`,
    (track) => getComputedStyle(track).transform,
  );
  await mouseDrag(carousel, -step * 0.8, 0);
  assert.equal(await index(), 3);
  const transformAfter = await page.$eval(
    `${carousel} .will-change-transform`,
    (track) => getComputedStyle(track).transform,
  );
  assert.notEqual(transformAfter, transformBefore);
  await mouseDrag(carousel, -step * 0.8, 0);
  assert.equal(await index(), 4);
  assert.equal(
    await page.$eval(`${carousel} [aria-label="Next card"]`, (button) => button.disabled),
    true,
  );
  await mouseDrag(carousel, -step * 0.8, 0);
  assert.equal(await index(), 4, "dragging past the last card should stay on it");
  await click(`${carousel} [aria-label="Previous card"]`);
  await wait(80);
  assert.equal(await index(), 3);
  await click(`${carousel} button[aria-label^="Show card 1:"]`);
  await wait(80);
  assert.equal(await index(), 1);
}

async function exerciseCopy(root, card) {
  const button = `${root} button[data-copy-state]`;
  const checkMark = `${root} path[d="M5 12.5 10 17.5 19 7.5"]`;
  const checkVisible = () =>
    page.$eval(
      checkMark,
      (path) => getComputedStyle(path.parentElement.parentElement).opacity,
    );
  const invoke = async () => {
    if (card) await page.tap(button);
    else await click(button);
  };

  assert.equal(await copyState(root), "idle");
  await invoke();
  await waitForCopyState(root, "copied");
  assert.equal(await page.evaluate(() => window.lastCopy), "FEELCURVE-2026");
  assert.match(
    await text(button),
    card ? /已复制到剪贴板/ : /Copied to clipboard/,
  );
  if (card) {
    assert.equal(
      await page.$eval(
        checkMark,
        (path) => path.parentElement.parentElement.style.transition,
      ),
      "none",
    );
  } else {
    await wait(320);
  }
  assert.equal(await checkVisible(), "1");

  // A failed write must never show the success check.
  await page.evaluate(() => {
    window.failNextCopy = true;
  });
  await invoke();
  await waitForCopyState(root, "error");
  if (card) await wait(60);
  else await wait(320);
  assert.match(
    await text(button),
    card ? /复制失败，再试一次/ : /Couldn't copy\. Try again/,
  );
  assert.match(
    await text(`${root} [role="status"]`),
    card ? /剪贴板不可用/ : /Clipboard unavailable/,
  );
  assert.equal(await checkVisible(), "0");

  // Retrying after a failure copies again and resets the hold timer.
  await page.evaluate(() => {
    window.failNextCopy = false;
  });
  await invoke();
  await waitForCopyState(root, "copied");
  if (card) await wait(60);
  else await wait(320);
  assert.equal(await checkVisible(), "1");
  await invoke();
  await wait(550);
  await invoke();
  await wait(card ? 700 : 550);
  assert.equal(
    await copyState(root),
    "copied",
    "clicking again should restart the confirmation hold",
  );
  await waitForCopyState(root, "idle", 2600);
}

async function exercise(slug, root, card) {
  switch (slug) {
    case "spring-bottom-sheet":
      await exerciseSheet(root, card);
      break;
    case "reorder-list":
      await exerciseReorder(root, card);
      break;
    case "accordion":
      await exerciseAccordion(root, card);
      break;
    case "spring-carousel":
      await exerciseCarousel(root, card);
      break;
    case "copy-confirmation":
      await exerciseCopy(root, card);
      break;
    default:
      throw new Error(slug);
  }
}

async function clippedControls(slug) {
  return page.$$eval(`[data-stage="${slug}"]`, (stages) =>
    stages.flatMap((stage) => {
      const frame = stage.getBoundingClientRect();
      const controls = stage.querySelectorAll(
        "button:not([hidden]), [role=slider], textarea, input, [data-demo] > div",
      );
      const clipped = [...controls].some((control) => {
        if (control.closest("[inert]")) return false;
        const box = control.getBoundingClientRect();
        return (
          box.width > 0 &&
          (box.top < frame.top - 1 ||
            box.bottom > frame.bottom + 1 ||
            box.left < frame.left - 1 ||
            box.right > frame.right + 1)
        );
      });
      return clipped ? [stage.dataset.stage] : [];
    }),
  );
}

try {
  console.log(await browser.version());
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value) => {
          if (window.failNextCopy) throw new Error("Denied by verification");
          window.lastCopy = value;
        },
      },
    });
  });
  await page.goto(`${base}/effects`, { waitUntil: "domcontentloaded" });
  const catalog = await (await fetch(`${base}/catalog.json`)).json();

  for (const slug of slugs) {
    const root = `[data-demo="${slug}"]`;
    const params = catalog.effects.find((effect) => effect.slug === slug)?.params;
    try {
      assert.ok(params && params.length >= 3, `${slug} catalog params missing`);
      await page.setViewport(mobile);
      await page.emulateMediaFeatures([
        { name: "prefers-reduced-motion", value: "reduce" },
      ]);
      await page.evaluate(() => {
        localStorage.setItem("fc-locale", "zh");
        localStorage.setItem("fc-theme", "light");
        window.failNextCopy = false;
      });
      await page.goto(`${base}/effects?q=${slug}`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector(
        `html[lang^=zh] [data-stage="${slug}"][data-stage-theme=light] ${root}`,
      );
      await page.evaluate(() => document.fonts.ready);

      for (const width of [320, 390, 561, 821, 1201, 1440]) {
        await page.setViewport({ width, height: 900 });
        await wait(250);
        assert.ok(
          (await page.$(`[data-stage="${slug}"]`)) !== null,
          `${slug} card is missing at ${width}px`,
        );
        assert.deepEqual(
          await clippedControls(slug),
          [],
          `${slug} controls clipped at ${width}px`,
        );
      }
      await page.setViewport(mobile);
      await wait(250);
      await center(root);
      await wait(180);
      await exercise(slug, root, true);
      assert.equal(
        new URL(page.url()).pathname,
        "/effects",
        `${slug} card interaction navigated away`,
      );
      console.log("CARD", slug);

      const link = `[data-effect-link="${slug}"]`;
      await center(link);
      await page.waitForFunction(
        (selector) => {
          const node = document.querySelector(selector);
          if (!node) return false;
          const box = node.getBoundingClientRect();
          return node.contains(
            document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
          );
        },
        {},
        link,
      );
      await page.tap(link);
      await page.waitForSelector(`[data-effect-preview] ${root}`);
      assert.equal(new URL(page.url()).pathname, `/effects/${slug}`);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${slug} detail overflows horizontally`,
      );

      // Switch only the preview theme while the site stays light.
      await click("[data-effect-preview] [role=group] button:first-child");
      await page.waitForSelector(`[data-stage-theme=dark] ${root}`);
      assert.equal(await attr("html", "data-theme"), "light");
      // Switch the preview back to light, then to dark again.
      await click("[data-effect-preview] [role=group] button:nth-child(2)");
      await page.waitForSelector(`[data-stage-theme=light] ${root}`);
      await click("[data-effect-preview] [role=group] button:first-child");
      await page.waitForSelector(`[data-stage-theme=dark] ${root}`);

      await page.setViewport(desktop);
      await page.emulateMediaFeatures([
        { name: "prefers-reduced-motion", value: "no-preference" },
      ]);
      await page.evaluate(() => {
        localStorage.setItem("fc-locale", "en");
        localStorage.setItem("fc-theme", "dark");
        window.failNextCopy = false;
      });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForSelector(`html[lang^=en] [data-stage-theme=dark] ${root}`);
      await page.waitForSelector(selected);
      await page.evaluate(() => document.fonts.ready);
      await center(root);
      await wait(150);
      await exercise(slug, root, false);

      // Check the site theme and both preview theme choices independently.
      await click("[data-effect-preview] [role=group] button:nth-child(2)");
      await page.waitForSelector(`[data-stage-theme=light] ${root}`);
      assert.equal(await attr("html", "data-theme"), "dark");
      await click("[data-effect-preview] [role=group] button:first-child");
      await page.waitForSelector(`[data-stage-theme=dark] ${root}`);

      // Tune with the loose preset, push the first parameter to its maximum,
      // share the URL, and check the round trip on a fresh mobile page.
      await click("[data-preset=loose]");
      await key(range, "End");
      const first = params[0];
      await page.waitForFunction(
        (key, value) =>
          new URL(location.href).searchParams.get(key) === value,
        {},
        first.key,
        String(first.max),
      );
      await click("[data-share-status]");
      await page.waitForSelector("[data-share-status=shared]");
      const url = await page.evaluate(() => window.lastCopy);
      assert.equal(new URL(url).origin, base);
      assert.deepEqual(Object.fromEntries(new URL(url).searchParams), {
        ...Object.fromEntries(
          params.map((param, index) => [
            param.key,
            String(index === 0 ? param.max : param.default),
          ]),
        ),
        stack: "react",
        lang: "en",
        variant: "full",
      });

      await click("#effect-output [role=tab]:last-child");
      await click("#effect-output [data-copy-status]");
      await page.waitForSelector("#effect-output [data-copy-status=copied]");
      assert.ok(
        (
          await page.evaluate(() => window.lastCopy)
        ).includes(`export function ${componentNames[slug]}`),
        `${slug} source copy should contain the component source`,
      );

      const other = await browser.newPage();
      try {
        watch(other);
        await other.setViewport(mobile);
        await other.goto(url, { waitUntil: "domcontentloaded" });
        await other.waitForFunction(
          (selector, value) =>
            document.querySelector(selector)?.valueAsNumber === value,
          {},
          range,
          first.max,
        );
        const expected = [
          first.max,
          ...params.slice(1).map((param) => param.default),
        ];
        assert.deepEqual(
          await other.$$eval(range, (inputs) =>
            inputs.map((input) => input.valueAsNumber),
          ),
          expected,
        );
        await other.$eval(
          "section:has([data-preset]) h2 + button",
          (button) => button.click(),
        );
        await other.waitForSelector(selected);
        assert.deepEqual(
          await other.$$eval(range, (inputs) =>
            inputs.map((input) => input.valueAsNumber),
          ),
          params.map((param) => param.default),
        );
      } finally {
        await other.close();
        await page.bringToFront();
      }

      console.log("PASS", slug);
    } catch (error) {
      console.error(
        "FAIL",
        slug,
        page.url(),
        error.message,
        error.stack?.split("\n").find((line) => line.includes("verify-polish")),
      );
      errors.push(slug);
    }
  }

  assert.deepEqual(pageErrors, [], `page errors: ${pageErrors.join(" | ")}`);
  assert.deepEqual(errors, [], `failed effects: ${errors.join(", ")}`);
} finally {
  await browser.close();
}
