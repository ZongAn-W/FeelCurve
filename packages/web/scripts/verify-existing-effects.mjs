import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const base = process.env.VERIFY_BASE ?? "http://127.0.0.1:3100";
const out = process.env.VERIFY_OUT ?? join(tmpdir(), "feelcurve-verify-existing");
mkdirSync(out, { recursive: true });

const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((candidate) => candidate && existsSync(candidate));
assert.ok(executablePath, "Set CHROME_PATH to a Chromium browser");

// The first 15 effects predate the five added by the upgrade plan.
const slugs = [
  "magnetic-button",
  "spotlight-card",
  "staggered-text",
  "liquid-glass-button",
  "submit-button",
  "jelly-toggle",
  "hold-to-delete",
  "animated-number",
  "digit-roller",
  "skeleton-shimmer",
  "stagger-list",
  "toast-exit",
  "nav-indicator",
  "modal-entrance",
  "theme-reveal",
];

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  userDataDir: process.env.VERIFY_PROFILE,
});
const page = await browser.newPage();
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));

let currentPage = "/";
const failures = [];

async function setLocale(locale, theme = "dark") {
  await page.evaluate((value, mode) => {
    localStorage.setItem("fc-locale", value);
    localStorage.setItem("fc-theme", mode);
  }, locale, theme);
}

async function setReducedMotion(reduce) {
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" },
  ]);
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
}

async function visit(path, selector, locale = "en") {
  currentPage = path;
  const response = await page.goto(new URL(path, base).href, { waitUntil: "domcontentloaded" });
  assert.ok(response && (response.ok() || response.status() === 304), `${path} returned ${response?.status()}`);
  await page.waitForSelector(selector, { visible: true, timeout: 20000 });
  await page.waitForFunction(
    (expected) => document.documentElement.lang.startsWith(expected),
    { timeout: 5000 },
    locale,
  );
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
    0,
    `${path} overflows horizontally`,
  );
}

async function center(selector) {
  const element = await page.waitForSelector(selector, { visible: true });
  await element.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  const { x, y, width, height } = await element.boundingBox();
  assert.ok(width > 0 && height > 0, `${selector} has no visible box`);
  return [Math.round(x + width / 2), Math.round(y + height / 2)];
}

async function clickText(scope, text) {
  const clicked = await page.evaluate(
    (rootSelector, label) => {
      const root = document.querySelector(rootSelector);
      const target = [...(root?.querySelectorAll("button") ?? [])].find(
        (node) => node.textContent?.trim() === label,
      );
      if (!target) return false;
      target.click();
      return true;
    },
    scope,
    text,
  );
  assert.ok(clicked, `button "${text}" not found in ${scope}`);
}

async function clickPrefix(scope, prefix) {
  const clicked = await page.evaluate(
    (rootSelector, label) => {
      const root = document.querySelector(rootSelector);
      const target = [...(root?.querySelectorAll("button") ?? [])].find((node) =>
        node.textContent?.trim().startsWith(label),
      );
      if (!target) return false;
      target.click();
      return true;
    },
    scope,
    prefix,
  );
  assert.ok(clicked, `button starting with "${prefix}" not found in ${scope}`);
}

async function test(name, fn) {
  const startedAt = Date.now();
  try {
    await fn();
    console.log(`PASS ${name} (${Date.now() - startedAt}ms)`);
  } catch (error) {
    failures.push(`${name} @ ${currentPage}`);
    try {
      await page.screenshot({
        path: join(out, `fail-${failures.length}-${Date.now()}.png`),
        fullPage: true,
      });
    } catch {}
    console.log(`FAIL ${name} @ ${currentPage}\n     ${error.message}`);
  }
}

try {
  await page.setViewport({ width: 1440, height: 960 });
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await setLocale("en");
  await setReducedMotion(false);

  await test("demo surfaces follow the site theme and the local preview switch", async () => {
    const panels = [
      "[data-demo=digit-roller] > div",
      "[data-stagger-index]",
      "[data-demo=nav-indicator] [role=tabpanel]",
      "[data-demo=modal-entrance] > div",
      "[data-demo=theme-reveal] [data-theme]",
    ];
    const isLight = (selector) => page.$eval(selector, (node) => {
      const rgb = getComputedStyle(node).backgroundColor.match(/[0-9]+/g);
      return rgb.slice(0, 3).every((channel) => Number(channel) > 200);
    });
    for (const mode of ["dark", "light"]) {
      await setLocale("en", mode);
      await visit("/effects", "[data-effect-card] [data-stage-theme=" + mode + "]");
      await center("[data-effect-card=theme-reveal]");
      await page.waitForSelector("[data-demo=theme-reveal] [data-theme=" + mode + "]");
      for (const selector of panels) {
        assert.equal(await isLight(selector), mode === "light", mode + " " + selector);
      }
      const backgrounds = await page.evaluate(() =>
        ["[data-demo=magnetic-button] button", "[data-skeleton-card]"].map(
          (selector) => getComputedStyle(document.querySelector(selector)).backgroundColor,
        ),
      );
      assert.deepEqual(backgrounds, mode === "light"
        ? ["rgb(255, 255, 255)", "rgb(255, 255, 255)"]
        : ["rgb(242, 240, 233)", "rgb(18, 21, 26)"]);
    }
    await visit("/effects/digit-roller", "[data-stage-theme=light]");
    assert.ok(await isLight(panels[0]));
    await clickText("main", "Dark");
    await page.waitForSelector("[data-stage-theme=dark]");
    assert.equal(await isLight(panels[0]), false);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "light");
  });

  // Both languages, every old detail page and its generated prompt.
  for (const locale of ["en", "zh"]) {
    await test(`${locale}: 15 detail pages and prompts`, async () => {
      await setLocale(locale);
      await visit("/effects", "[data-effect-card]", locale);
      const total = await page.$eval('[aria-controls=effect-results][aria-pressed=true]', (el) => Number(el.lastElementChild.textContent));
      assert.equal(await page.$$eval("[data-effect-card]", (nodes) => nodes.length), total);
      for (const slug of slugs) {
        const path = `/effects/${slug}`;
        await visit(path, `[data-demo=${slug}]`, locale);
        await page.waitForSelector(".prompt-body", { timeout: 15000 });
        const prompt = await page.$eval(".prompt-body", (node) => node.textContent?.trim() ?? "");
        assert.ok(prompt.length > 120, `${path} prompt too short (${prompt.length})`);
      }
    });
  }

  await setLocale("en");
  await setReducedMotion(false);

  await test("magnetic button follows the pointer", async () => {
    await visit("/effects/magnetic-button", "[data-demo=magnetic-button]");
    const [x, y] = await center("[data-demo=magnetic-button] button");
    await page.mouse.move(x + 26, y + 4);
    await delay(180);
    const transform = await page.$eval("[data-demo=magnetic-button] button", (node) => getComputedStyle(node).transform);
    assert.notEqual(transform, "none", "button transform did not change");
    await page.mouse.move(2, 2);
  });

  await test("spotlight lights while hovered and clears on leave", async () => {
    await visit("/effects/spotlight-card", "[data-demo=spotlight-card]");
    const [x, y] = await center("[data-demo=spotlight-card]");
    await page.mouse.move(x - 24, y - 12);
    await delay(180);
    assert.ok(await page.$eval("[data-demo=spotlight-card] [data-spotlight-glow]", (node) => Number(getComputedStyle(node).opacity)) > 0.05);
    await page.mouse.move(2, 2);
    await delay(420);
    assert.ok(await page.$eval("[data-demo=spotlight-card] [data-spotlight-glow]", (node) => Number(getComputedStyle(node).opacity)) < 0.03);
  });

  await test("spotlight depth follows the URL and reduced motion centers the glow", async () => {
    await visit("/effects/spotlight-card?contentDepth=6", "[data-spotlight-glow]");
    await page.waitForFunction(() =>
      document.querySelector("[data-demo=spotlight-card] h3")?.parentElement.parentElement.style.transform === "translateZ(6px)",
    );
    const [x, y] = await center("[data-demo=spotlight-card]");
    await page.mouse.move(x + 70, y - 40);
    await delay(150);
    await setReducedMotion(true);
    await page.waitForFunction(() => {
      const glow = document.querySelector("[data-spotlight-glow]");
      return getComputedStyle(glow).opacity === "1" && glow.style.background.includes("50% 50%");
    }, { timeout: 2500 });
    await setReducedMotion(false);
  });

  for (const [locale, query] of [
    ["zh", ""],
    ["zh", "?wordMode=1&maxDelayMs=200"],
    ["en", ""],
  ]) {
    await setLocale(locale);
    const mode = query ? "word mode with delay cap" : "default";
    await test(locale + ": staggered replay across lines (" + mode + ")", async () => {
      const demo = "[data-demo=staggered-text]";
      await visit("/effects/staggered-text" + query, demo, locale);
      // The server renders default parameters before the workbench reads the URL.
      await page.waitForFunction(
        (capped) => {
          const root = document.querySelector("[data-effective-stagger]");
          return root?.querySelector(".staggered-unit")?.getAnimations().length &&
            (!capped || document.querySelector("[data-stagger-effective]") !== null);
        },
        { timeout: 5000 },
        Boolean(query),
      );
      const previous = await page.$("[data-effective-stagger]");
      await clickText(demo, locale === "zh" ? "重播" : "Replay");
      await page.waitForFunction(
        (old) => {
          const current = document.querySelector("[data-effective-stagger]");
          return !old.isConnected && current?.dataset.visibleUnits === old.dataset.visibleUnits &&
            current.querySelector(".staggered-unit")?.getAnimations().length;
        },
        { timeout: 5000 },
        previous,
      );
      const { gap, delays } = await page.$eval("[data-effective-stagger]", (root) => ({
        gap: Number(root.dataset.effectiveStagger),
        delays: Array.from(root.querySelectorAll(".staggered-unit"), (unit) => {
          const fade = unit.getAnimations().find((animation) =>
            animation.effect.getKeyframes().some((frame) => "opacity" in frame),
          );
          return fade?.effect.getTiming().delay;
        }),
      }));
      assert.ok(gap > 0 && delays.length > 2);
      if (query) assert.ok(Math.abs(delays.at(-1) - 200) < 0.1);
      delays.forEach((delayMs, index) => {
        assert.ok(
          Math.abs(delayMs - index * gap) < 0.1,
          "Unexpected delay at unit " + index + ": " + delayMs + "ms",
        );
      });
    });
  }

  await test("liquid glass button compresses while held", async () => {
    await visit("/effects/liquid-glass-button", "[data-demo=liquid-glass-button-stage]");
    const [x, y] = await center("[data-demo=liquid-glass-button]");
    await page.mouse.move(x, y);
    await page.mouse.down();
    await delay(120);
    const transform = await page.$eval("[data-demo=liquid-glass-button]", (node) => getComputedStyle(node).transform);
    await page.mouse.up();
    assert.notEqual(transform, "none", "button did not compress on press");
  });

  await test("keyboard pressure lights the glass and releases cleanly", async () => {
    const button = "[data-demo=liquid-glass-button]";
    await visit("/effects/liquid-glass-button", button);
    await page.mouse.move(5, 5);
    await page.focus(button);
    await page.keyboard.down("Space");
    try {
      await page.waitForFunction((selector) => {
        const node = document.querySelector(selector);
        const sheen = node.querySelector('[style*="mix-blend-mode: screen"]');
        return node.style.getPropertyValue("--mx") === "50%" && Number(sheen?.style.opacity) > 0.1;
      }, { timeout: 2500 }, button);
    } finally {
      await page.keyboard.up("Space");
    }
    await page.waitForFunction((selector) =>
      getComputedStyle(document.querySelector(selector)).transform === "none", { timeout: 3000 }, button);
  });

  await test("submit button settles success and failure", async () => {
    await visit("/effects/submit-button", "[data-demo=submit-button]");
    await page.click('button[aria-label="Submit form"]');
    await page.waitForFunction(() => document.body.innerText.toLowerCase().includes("last result: success"), { timeout: 8000 });
    await page.waitForFunction(() => document.querySelector('button[aria-label="Submit form"]')?.getAttribute("data-phase") === "idle", { timeout: 4000 });
    await page.$eval("[data-demo=submit-button] input[role=switch]", (node) => node.click());
    await page.click('button[aria-label="Submit form"]');
    await page.waitForFunction(() => document.body.innerText.toLowerCase().includes("last result: failure"), { timeout: 8000 });
  });

  await test("submission keeps its original result when preferences change", async () => {
    const submit = "[data-demo=submit-button] button[data-phase]";
    await visit("/effects/submit-button", submit);
    await page.click(submit);
    await page.waitForSelector(submit + '[aria-busy="true"]');
    await page.$eval("[data-demo=submit-button] input[role=switch]", (node) => node.click());
    await setReducedMotion(true);
    await page.waitForSelector(submit + '[data-phase=success][aria-busy="false"]', { timeout: 600 });
    await setReducedMotion(false);
  });

  await test("jelly toggle switches and updates aria state", async () => {
    await visit("/effects/jelly-toggle", "[data-demo=jelly-toggle]");
    const toggle = await page.waitForSelector('[data-demo=jelly-toggle] [role=switch]');
    assert.equal(await toggle.evaluate((node) => node.getAttribute("aria-checked")), "false");
    await toggle.click();
    await page.waitForFunction(() => document.querySelector("[data-demo=jelly-toggle] [role=switch]")?.getAttribute("aria-checked") === "true");
  });

  await test("a scaled jelly toggle uses local travel, including a slow release", async () => {
    const toggle = "[data-demo=jelly-toggle] [role=switch]";
    await visit("/effects/jelly-toggle", toggle);
    await page.$eval(toggle, (node) => { node.style.transform = "scale(0.6)"; });
    const [x, y] = await center(toggle);
    await page.mouse.move(x - 16, y);
    await page.mouse.down();
    await page.mouse.move(x + 6, y, { steps: 4 });
    await delay(150);
    await page.mouse.up();
    await page.waitForSelector(toggle + '[aria-checked=true]', { timeout: 2000 });
    await page.keyboard.press("Space");
    await page.waitForSelector(toggle + '[aria-checked=false]', { timeout: 2000 });
  });

  await test("hold to delete cancels at the edge and completes", async () => {
    await visit("/effects/hold-to-delete", "button[data-demo=hold-to-delete]");
    const button = "button[data-demo=hold-to-delete]";
    const [x, y] = await center(button);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await delay(180);
    assert.equal(await page.$eval(button, (node) => node.dataset.state), "holding");
    await page.mouse.move(5, 5);
    await page.mouse.up();
    await delay(120);
    const afterCancel = await page.$eval(button, (node) => node.dataset.state);
    assert.ok(["cancelled", "idle"].includes(afterCancel), `edge cancel left state ${afterCancel}`);
    await page.focus(button);
    await page.keyboard.down("Space");
    await delay(120);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    assert.equal(await page.$eval(button, (node) => node.dataset.state), "idle");
    await page.keyboard.up("Space");
    await delay(500);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await delay(2400);
    await page.mouse.up();
    await page.waitForSelector('button[aria-label="Undo delete"]', { visible: true });
    await page.click('button[aria-label="Undo delete"]');
    await page.waitForSelector(button, { visible: true });
  });

  await test("animated number retargets, passes NaN, and restores", async () => {
    await visit("/effects/animated-number", "[data-demo=animated-number]");
    const number = "[data-demo=animated-number] [data-animated-number]";
    const before = await page.$eval(number, (node) => node.textContent?.trim());
    await clickPrefix("[data-demo=animated-number]", "Refresh ");
    await page.waitForFunction(
      (previous, selector) => document.querySelector(selector)?.textContent?.trim() !== previous,
      { timeout: 3000 },
      before,
      number,
    );
    await clickText("[data-demo=animated-number]", "Pass NaN");
    await page.waitForFunction((selector) => document.querySelector(selector)?.textContent?.trim() === "NaN", {}, number);
    await clickText("[data-demo=animated-number]", "Restore live value");
    await page.waitForFunction((selector) => document.querySelector(selector)?.textContent?.trim() !== "NaN", {}, number);
  });

  await test("digit roller advances and reports settled", async () => {
    await visit("/effects/digit-roller", "[data-demo=digit-roller]");
    await delay(950);
    const read = () => page.$eval(".fc-digit-roller-sr", (node) => node.textContent?.trim());
    const before = await read();
    await clickText("[data-demo=digit-roller]", "Next number");
    await page.waitForFunction((previous) => document.querySelector(".fc-digit-roller-sr")?.textContent?.trim() !== previous, { timeout: 3000 }, before);
    await page.waitForFunction(() => document.querySelector("[data-demo=digit-roller] [role=status]")?.textContent?.includes("settled"), { timeout: 5000 });
  });

  await test("carry mode fades visible digits before removing their slots", async () => {
    await visit("/effects/digit-roller?carry=1", "[data-demo=digit-roller]");
    await delay(1700);
    await clickText("[data-demo=digit-roller]", "Reset");
    await delay(1000);
    await clickText("[data-demo=digit-roller]", "Next number");
    const slot = ".fc-digit-roller-digit--exit";
    await page.waitForSelector(slot, { timeout: 1000 });
    await delay(125);
    const exiting = await page.$$eval(slot, (nodes) => nodes.map((node) => {
      const row = node.querySelector(".fc-digit-roller-row").getBoundingClientRect();
      const box = node.getBoundingClientRect();
      return row.top >= box.top - 1 && row.bottom <= box.bottom + 1 ? node.textContent : null;
    }));
    assert.deepEqual(exiting, ["2", "8"]);
    await page.waitForSelector(slot, { hidden: true });
    assert.equal(await page.$eval(".fc-digit-roller-sr", (node) => node.textContent), "1,299");
  });

  await test("unified shimmer follows each block in scaled previews", async () => {
    await visit("/effects/skeleton-shimmer?unifiedSweep=1", "[data-skeleton-unified]");
    const aligned = await page.$eval("[data-skeleton-card]", async (card) => {
      card.style.transform = "scale(0.75)";
      card.style.width = "90%";
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const mask = decodeURIComponent(card.querySelector("[data-skeleton-unified]").style.maskImage);
      const svg = new DOMParser().parseFromString(mask.slice(mask.indexOf("<svg"), mask.indexOf("</svg>") + 6), "image/svg+xml");
      const rects = svg.querySelectorAll("rect");
      return Array.from(card.querySelectorAll("[data-skeleton-block]")).every((block, i) => {
        const rect = rects[i];
        return rect && Number(rect.getAttribute("x")) === block.offsetLeft &&
          Number(rect.getAttribute("width")) === block.offsetWidth &&
          Number(rect.getAttribute("rx")) === parseFloat(block.style.borderRadius);
      });
    });
    assert.ok(aligned);
  });

  await test("skeleton swaps to loaded content with the same box", async () => {
    await visit("/effects/skeleton-shimmer", "[data-demo=skeleton-shimmer]");
    const outer = "[data-demo=skeleton-shimmer] > div";
    const before = await page.$eval(outer, (node) => node.getBoundingClientRect().height);
    await clickText("[data-demo=skeleton-shimmer]", "Loaded");
    await page.waitForFunction(() => !document.querySelector("[data-skeleton-card]"));
    const after = await page.$eval(outer, (node) => node.getBoundingClientRect().height);
    assert.ok(Math.abs(before - after) <= 1, `height changed ${before} → ${after}`);
    await clickText("[data-demo=skeleton-shimmer]", "Loading");
    await page.waitForSelector("[data-skeleton-card]", { visible: true });
  });

  await test("stagger list appends two rows without remounting", async () => {
    await visit("/effects/stagger-list", "[data-demo=stagger-list]");
    const count = () => page.$$eval("[data-demo=stagger-list] li[data-stagger-id]", (nodes) => nodes.length);
    const before = await count();
    await page.click("[data-add-rows=stagger-list]");
    await page.waitForFunction(
      (expected) => document.querySelectorAll("[data-demo=stagger-list] li[data-stagger-id]").length === expected,
      { timeout: 3000 },
      before + 2,
    );
    await page.click("[data-replay=stagger-list]");
    assert.equal(await count(), before + 2);
    await setReducedMotion(true);
    await page.waitForFunction(() =>
      [...document.querySelectorAll("li[data-stagger-id]")].every((el) =>
        !el.style.animationDelay && getComputedStyle(el).opacity === "1"),
    );
    await setReducedMotion(false);
  });

  await test("toast stack pushes and dismisses a toast", async () => {
    await visit("/effects/toast-exit", "[data-demo=toast-exit]");
    await page.waitForSelector("[data-demo=toast-exit] [data-toast]", { timeout: 5000 });
    const before = await page.$$eval("[data-demo=toast-exit] [data-toast]", (nodes) => nodes.length);
    await page.click("[data-demo=toast-exit] button[aria-label='Dismiss toast']");
    await page.waitForFunction(
      (expected) => document.querySelectorAll("[data-demo=toast-exit] [data-toast]").length < expected,
      { timeout: 3000 },
      before,
    );
  });

  await test("toast hold begins after entrance and pauses on keyboard focus", async () => {
    const root = "[data-demo=toast-exit]";
    await visit("/effects/toast-exit?enterMs=400&holdMs=1200", root);
    await page.mouse.move(1, 1);
    await page.click(root + " [data-push=error]");
    const toast = root + " [data-toast=error]";
    await page.focus(toast + " button");
    await delay(1700);
    assert.equal(await page.$eval(toast, (el) => el.dataset.exiting), "false");
    await page.focus(root + " [data-push=success]");
    await page.waitForSelector(toast + "[data-exiting=true]", { timeout: 2500 });
    await page.waitForSelector(toast, { hidden: true });
    const elapsed = await page.$eval(root, (panel) => new Promise((resolve) => {
      const start = performance.now();
      const timeout = setTimeout(() => {
        observe.disconnect();
        resolve(-1);
      }, 4500);
      const observe = new MutationObserver(() => {
        if (!panel.querySelector("[data-toast=error][data-exiting=true]")) return;
        observe.disconnect();
        clearTimeout(timeout);
        resolve(performance.now() - start);
      });
      observe.observe(panel, { subtree: true, attributes: true });
      panel.querySelector("[data-push=error]").click();
    }));
    assert.ok(elapsed >= 1500, "entrance time consumed the hold");
  });

  await test("navigation indicator follows the selected tab", async () => {
    await visit("/effects/nav-indicator", "[data-demo=nav-indicator]");
    const picked = await page.evaluate(() => {
      const root = document.querySelector("[data-demo=nav-indicator]");
      const tab = [...(root?.querySelectorAll("[role=tab]") ?? [])].find((node) => node.textContent?.trim() === "Activity");
      tab?.click();
      return Boolean(tab);
    });
    assert.ok(picked, "Activity tab not found");
    await page.waitForFunction(() => {
      const root = document.querySelector("[data-demo=nav-indicator]");
      return [...(root?.querySelectorAll("[role=tab]") ?? [])].some((node) => node.getAttribute("aria-selected") === "true" && node.textContent?.trim() === "Activity");
    });
    await delay(600);
    const offset = await page.evaluate(() => {
      const root = document.querySelector("[data-demo=nav-indicator]");
      const tab = [...(root?.querySelectorAll("[role=tab]") ?? [])].find((node) => node.getAttribute("aria-selected") === "true");
      const bar = root?.querySelector("[data-nav-indicator]");
      const a = tab?.getBoundingClientRect();
      const b = bar?.getBoundingClientRect();
      return a && b ? Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2) : Infinity;
    });
    assert.ok(offset < 2.5, `indicator center offset ${offset}px`);
  });

  await test("modal traps focus, closes on Escape, and restores focus", async () => {
    await visit("/effects/modal-entrance", "[data-demo=modal-entrance]");
    await page.click("[data-demo=modal-entrance] [data-demo-open]");
    await page.waitForSelector("[role=dialog]", { visible: true });
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("role")), "dialog");
    await page.keyboard.down("Shift");
    await page.keyboard.press("Tab");
    await page.keyboard.up("Shift");
    assert.ok(await page.evaluate(() =>
      document.activeElement === [...document.querySelectorAll("[role=dialog] button")].at(-1),
    ));
    for (let index = 0; index < 5; index += 1) {
      await page.keyboard.press("Tab");
      assert.ok(await page.evaluate(() => Boolean(document.activeElement?.closest("[role=dialog]"))), "focus escaped the dialog");
    }
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[role=dialog]"));
    await page.waitForFunction(() => document.activeElement?.hasAttribute("data-demo-open"));
  });

  await test("theme reveal switches the stage theme", async () => {
    await visit("/effects/theme-reveal", "[data-demo=theme-reveal]");
    const stage = "[data-stage=theme-reveal]";
    const before = await page.$eval(stage, (node) => node.dataset.theme);
    await clickText("[data-demo=theme-reveal]", "Toggle theme");
    await page.waitForFunction(
      (selector, previous) => document.querySelector(selector)?.dataset.theme !== previous,
      { timeout: 5000 },
      stage,
      before,
    );
  });

  await test("rapid theme switches preserve the stage snapshot name", async () => {
    const stage = "[data-stage=theme-reveal]";
    await visit("/effects/theme-reveal", stage);
    const before = await page.$eval(stage, (node) => {
      node.style.viewTransitionName = "existing-preview";
      const previous = node.dataset.theme;
      for (let i = 0; i < 3; i++) node.querySelector("button").click();
      return previous;
    });
    await page.waitForFunction((selector, old) => {
      const node = document.querySelector(selector);
      return node.dataset.theme !== old && node.style.viewTransitionName === "existing-preview";
    }, { timeout: 4000 }, stage, before);
  });

  await test("reduced motion keeps all 15 old effects visible", async () => {
    await setReducedMotion(true);
    await setLocale("en");
    for (const slug of slugs) {
      await visit(`/effects/${slug}`, `[data-demo=${slug}]`);
    }
  });

  await test("reduced motion: modal and navigation stay operable", async () => {
    await setReducedMotion(true);
    await visit("/effects/modal-entrance", "[data-demo=modal-entrance]");
    await page.click("[data-demo=modal-entrance] [data-demo-open]");
    await page.waitForSelector("[role=dialog]", { visible: true });
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[role=dialog]"));
    await visit("/effects/nav-indicator", "[data-demo=nav-indicator]");
    await page.evaluate(() => document.querySelectorAll("[data-demo=nav-indicator] [role=tab]")[1]?.click());
    await page.waitForFunction(() => document.querySelectorAll("[data-demo=nav-indicator] [role=tab]")[1]?.getAttribute("aria-selected") === "true");
  });

  assert.deepEqual(pageErrors, [], `page errors: ${pageErrors.join("; ")}`);
} finally {
  console.log(`\nScreenshots on failure: ${out}`);
  if (failures.length) {
    console.log(`\n${failures.length} failed:`);
    for (const failure of failures) console.log(`- ${failure}`);
  } else {
    console.log("\nAll existing-effect checks passed.");
  }
  await browser.close();
}

if (failures.length) process.exitCode = 1;
