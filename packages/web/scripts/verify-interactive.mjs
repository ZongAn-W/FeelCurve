import assert from "node:assert/strict";
import { existsSync } from "node:fs";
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
].find((candidate) => candidate && existsSync(candidate));
assert.ok(executablePath, "Set CHROME_PATH to a Chromium browser");

const slugs = ["tilt-card", "dock-magnification", "text-scramble", "like-burst", "swipe-stack"];
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  userDataDir: process.env.VERIFY_PROFILE,
});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));

async function visit(path, selector) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: "domcontentloaded" });
  assert.ok(
    response.ok() || response.status() === 304,
    `${path} returned ${response.status()}`,
  );
  await page.waitForSelector(selector, { visible: true });
  await page.waitForFunction(() => document.documentElement.lang.startsWith("en"));
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
    0,
    path,
  );
}

async function center(selector) {
  const element = await page.waitForSelector(selector, { visible: true });
  await element.evaluate((node) =>
    node.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const { x, y, width, height } = await element.boundingBox();
  assert.ok(width > 0 && height > 0, selector);
  return [Math.round(x + width / 2), Math.round(y + height / 2)];
}

async function setReducedMotion(reduce) {
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" },
  ]);
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
}

try {
  await page.evaluateOnNewDocument((origin) => {
    if (location.origin !== origin || window !== window.top) return;
    localStorage.setItem("fc-locale", "en");
    localStorage.setItem("fc-theme", "dark");
  }, new URL(base).origin);
  await setReducedMotion(false);
  await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
  for (const prefix of ["", "/classic"]) {
    await visit(`${prefix}/`, "[data-effect-card]");
    for (const slug of slugs) {
      const card = `[data-effect-card=${slug}]`;
      const offset = await page.$eval(
        card,
        (node, slug) => {
          const box = node.firstElementChild.getBoundingClientRect();
          const demo = node.querySelector(`[data-demo=${slug}]`).getBoundingClientRect();
          return Math.abs((demo.left + demo.right - box.left - box.right) / 2);
        },
        slug,
      );
      assert.ok(offset < 2, `${prefix}/${slug} off-center by ${offset}px`);
    }
    for (const slug of slugs) {
      const selector = `[data-demo=${slug}]`;
      await visit(`${prefix}/effects/${slug}`, selector);
      const [x, y] = await center(selector);
      assert.ok(
        await page.evaluate(
          (x, y, selector) => Boolean(document.elementFromPoint(x, y)?.closest(selector)),
          x,
          y,
          selector,
        ),
        `${prefix}/${slug} preview obscured`,
      );
    }
    console.log(`PASS ${prefix || "Swiss"} mobile library and five previews`);
  }

  const stack = "[data-demo=swipe-stack]";
  await visit("/effects/swipe-stack", stack);
  const [x, y] = await center(`${stack} button`);
  const current = () => page.$eval(`${stack} [role=status]`, (el) => el.textContent);
  const first = await current();
  await page.touchscreen.touchStart(x, y);
  await page.touchscreen.touchMove(x - 30, y);
  await delay(160); // Longer than the velocity sampling window.
  await page.touchscreen.touchEnd();
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector("[data-demo=swipe-stack] button > span"))
        .transform === "none",
  );
  assert.equal(await current(), first);
  await page.touchscreen.touchStart(x + 50, y);
  await page.touchscreen.touchMove(x - 65, y);
  await page.touchscreen.touchEnd();
  await page.waitForFunction(() =>
    document.querySelector("[data-demo=swipe-stack] [role=status]").textContent.includes("2/3"),
  );
  console.log("PASS touch return and single-card swipe");

  await page.setViewport({ width: 1366, height: 840 });
  const tilt = "[data-demo=tilt-card]";
  await visit("/effects/tilt-card", tilt);
  const [tx, ty] = await center(tilt);
  await page.mouse.move(tx + 65, ty - 40);
  const waitForTilt = (active) =>
    page.waitForFunction(
      (active) => {
        const face = document.querySelector("[data-demo=tilt-card] > span");
        return getComputedStyle(face).transform.includes("3d") === active;
      },
      {},
      active,
    );
  await waitForTilt(true);
  await setReducedMotion(true);
  await waitForTilt(false);
  await page.mouse.move(1, 1);
  await setReducedMotion(false);
  await page.focus(tilt);
  await page.keyboard.down("ArrowLeft");
  await waitForTilt(true);
  await page.keyboard.up("ArrowLeft");
  await waitForTilt(false);
  console.log("PASS tilt with mouse, keyboard and reduced motion");

  const dock = "[data-demo=dock-magnification]";
  await visit("/effects/dock-magnification", dock);
  const [dx, dy] = await center(dock);
  await page.mouse.move(dx, dy);
  await page.waitForFunction(() => {
    const sizes = Array.from(
      document.querySelectorAll("[data-demo=dock-magnification] button"),
      (button) => button.getBoundingClientRect().width,
    );
    return sizes[2] > sizes[1] && sizes[1] > sizes[0];
  });
  await page.mouse.move(1, 1);
  await page.focus(`${dock} button`);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await page.waitForSelector(`${dock} button:nth-of-type(2)[aria-pressed=true]`);
  console.log("PASS dock falloff and keyboard selection");

  const text = "[data-demo=text-scramble]";
  await visit("/effects/text-scramble", text);
  await setReducedMotion(true);
  const plain = () => page.$eval(`${text} > span > [aria-hidden]`, (el) => el.innerText);
  const original = await plain();
  await setReducedMotion(false);
  await page.click(text);
  await page.waitForSelector(`${text} .invisible`);
  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => !document.querySelector("[data-demo=text-scramble] .invisible"),
  );
  assert.equal(await plain(), original);
  console.log("PASS scramble replay and restoration");

  const like = "[data-demo=like-burst]";
  await visit("/effects/like-burst", like);
  await page.focus("input[type=range]");
  await page.keyboard.press("End");
  await page.waitForFunction(() => new URL(location.href).searchParams.get("count") === "36");
  await visit(page.url(), like);
  await page.waitForFunction(
    () =>
      document.querySelector("input[type=range]").value === "36" &&
      document.querySelector(".prompt-body").innerText.includes("(count) = 36"),
  );
  await page.click(like);
  const particleCount = (number) =>
    page.waitForFunction(
      (n) => document.querySelectorAll("[data-particle]").length === n,
      {},
      number,
    );
  await particleCount(36);
  await page.keyboard.press("Space");
  await page.waitForSelector(`${like}[aria-pressed=false]`);
  await particleCount(0);
  await setReducedMotion(true);
  await page.click(like);
  await page.waitForSelector(`${like}[aria-pressed=true]`);
  await particleCount(0);
  console.log("PASS tuned link, prompt, burst, undo and reduced motion");

  await setReducedMotion(false);
  await visit("/effects/swipe-stack", stack);
  await page.focus(`${stack} button`);
  await page.keyboard.press("ArrowRight");
  await setReducedMotion(true);
  await page.waitForFunction(() =>
    document.querySelector("[data-demo=swipe-stack] [role=status]").textContent.includes("2/3"),
  );
  await page.keyboard.press("Enter");
  assert.ok((await current()).includes("3/3"));
  assert.equal(
    await page.$eval(`${stack} button > span`, (el) => getComputedStyle(el).transform),
    "none",
  );
  console.log("PASS keyboard navigation and motion preference changes during exit");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
