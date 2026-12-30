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
  assert.ok(response.ok() || response.status() === 304, `${path} returned ${response.status()}`);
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
  await element.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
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

async function verifyControls() {
  const batch = [
    "elastic-slider",
    "pull-to-refresh",
    "nav-indicator",
    "magnetic-knob",
    "range-slider",
  ];
  const root = (slug) => "[data-demo=" + slug + "]";
  const values = (slug) =>
    page.$$eval(root(slug) + " input", (nodes) => nodes.map((n) => n.valueAsNumber));
  const list = root("pull-to-refresh") + " [role=region]";
  const status = () => page.$eval(root("pull-to-refresh"), (e) => e.dataset.status);
  const tabs = root("nav-indicator") + " [role=tab]";
  const selected = () =>
    page.$$eval(tabs, (els) => els.findIndex((e) => e.ariaSelected === "true"));
  const knob = root("magnetic-knob");
  const gain = () => page.$eval(knob, (e) => Number(e.ariaValueNow));
  async function swipe(x, y, dx, dy) {
    await page.touchscreen.touchStart(x, y);
    for (let n = 1; n <= 5; n++)
      await page.touchscreen.touchMove(Math.round(x + (dx * n) / 5), Math.round(y + (dy * n) / 5));
    await page.touchscreen.touchEnd();
  }
  for (const slug of batch) {
    await visit("/effects?q=" + slug, root(slug));
    const [x, y] = await center(root(slug));
    if (slug === "elastic-slider") {
      await swipe(x, y + 16, 65, 0);
      assert.ok((await values(slug))[0] > 50);
    } else if (slug === "range-slider") {
      await swipe(x - 56, y + 40, 130, 0);
      assert.deepEqual(await values(slug), [780, 900]);
    } else if (slug === "pull-to-refresh") {
      const [lx, ly] = await center(list);
      await swipe(lx, ly, 0, 84);
      assert.equal(await status(), "busy");
      await page.waitForSelector(root(slug) + "[data-status=done]");
      await swipe(lx, ly + 26, 0, -70);
      await page.waitForFunction((sel) => document.querySelector(sel).scrollTop > 0, {}, list);
    } else if (slug === "magnetic-knob") {
      await swipe(x, y - 55, 55, 55);
      assert.equal(await gain(), 10);
    } else {
      const [tx, ty] = await center(tabs);
      const last = await page.$eval(tabs + ":last-child", (el) => {
        const r = el.getBoundingClientRect();
        return r.x + r.width / 2;
      });
      await swipe(tx, ty, last - tx, 0);
      assert.equal(await selected(), 2);
    }
    assert.equal(new URL(page.url()).pathname, "/effects");
    await page.click("[data-effect-link=" + slug + "]");
    await page.waitForSelector("[data-effect-preview] " + root(slug), { visible: true });
    assert.equal(new URL(page.url()).pathname, "/effects/" + slug);
    if (slug === "nav-indicator") {
      await page.waitForSelector("[data-ink]");
      assert.equal(
        await page.$$eval(tabs, (items) => new Set(items.map((el) => el.offsetTop)).size),
        1,
      );
    }
    console.log("PASS touch card and detail", slug);
  }
  await page.setViewport({ width: 1366, height: 840 });
  async function drag(x, y, dx, dy, key) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 4 });
    if (key) await page.keyboard.press(key);
    await page.mouse.up();
  }
  await visit("/effects/elastic-slider", root("elastic-slider"));
  const [ex, ey] = await center("[data-elastic-track]");
  await page.mouse.click(ex + 11, ey);
  assert.deepEqual(await values("elastic-slider"), [50], "thumb edge preserves volume");
  const rail = await page.$eval("[data-elastic-track]", (node) => {
    const { left, right } = node.parentElement.getBoundingClientRect();
    return { left, right };
  });
  await page.mouse.move(ex, ey);
  await page.mouse.down();
  await page.mouse.move(rail.left - 40, ey);
  await page.waitForFunction(() =>
    Math.abs(parseFloat(document.querySelector("[data-elastic-track]").style.left) + 12) < 0.3,
    { timeout: 2000 },
  );
  await page.mouse.move(rail.right + 40, ey);
  await page.waitForFunction(() => {
    const track = document.querySelector("[data-elastic-track]");
    return parseFloat(track.style.left) === 0 && Math.abs(parseFloat(track.style.right) + 12) < 0.3;
  }, { timeout: 2000 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.deepEqual(await values("elastic-slider"), [50]);
  await drag(ex, ey, 200, 0, "Escape");
  assert.deepEqual(await values("elastic-slider"), [50]);
  await page.mouse.move(ex, ey);
  await page.mouse.down();
  await page.mouse.move(ex + 200, ey);
  assert.ok(await page.$eval("[data-elastic-track]", (el) => parseFloat(el.style.right) < 0));
  await page.mouse.up();
  assert.deepEqual(await values("elastic-slider"), [100]);
  await page.keyboard.press("Home");
  assert.deepEqual(await values("elastic-slider"), [0]);
  await setReducedMotion(true);
  assert.equal(
    await page.$eval("[data-elastic-track]", (el) => getComputedStyle(el).transitionProperty),
    "none",
  );
  await setReducedMotion(false);
  await visit("/effects/pull-to-refresh", list);
  const [px, py] = await center(list);
  await page.mouse.move(px, py);
  await page.mouse.down();
  await page.mouse.move(px, py + 80);
  await page.waitForSelector("[data-status=ready] [data-pull-progress]", { timeout: 2000 });
  await page.mouse.move(px, py + 32);
  await page.waitForFunction(() =>
    document.querySelector("[data-pull-progress]")?.getAttribute("stroke-dashoffset") === "0.5",
    { timeout: 2000 },
  );
  await page.mouse.up();
  assert.equal(await status(), "idle", "retreating cancels the pull");
  await drag(px, py, 0, 63);
  assert.equal(await status(), "idle");
  await drag(px, py, 0, 80, "Escape");
  assert.equal(await status(), "idle");
  await page.$eval(list, (el) => {
    el.scrollTop = 50;
  });
  await drag(px, py, 0, 90);
  assert.equal(await status(), "idle");
  await page.$eval(list, (el) => {
    el.scrollTop = 0;
  });
  await drag(px, py, 0, 64);
  assert.equal(await status(), "busy");
  await page.focus(root("pull-to-refresh") + " button");
  await page.keyboard.press("Enter");
  await page.waitForSelector("[data-status=done]");
  assert.match(await page.$eval(list, (el) => el.innerText), /^Prototype/);
  await page.keyboard.press("Space");
  assert.equal(await status(), "busy");
  await visit("/effects/magnetic-knob", knob);
  const [kx, ky] = await center(knob);
  await page.mouse.move(kx, ky - 80);
  await page.mouse.down();
  await page.mouse.move(kx, ky);
  await page.mouse.move(kx, ky + 80);
  await page.mouse.up();
  assert.equal(await gain(), 6, "passing through the center should not spin half a turn");
  await drag(kx, ky - 80, 60, 20, "Escape");
  assert.equal(await gain(), 6);
  await drag(kx, ky - 80, 60, 20);
  assert.equal(await gain(), 8);
  await drag(kx + 65, ky + 60, -80, 20);
  assert.equal(await gain(), 12);
  await page.keyboard.press("ArrowLeft");
  assert.equal(await gain(), 11);
  await visit("/effects/range-slider", root("range-slider"));
  const [upperX, upperY] = await center("[data-range-thumb='1']");
  await drag(upperX, upperY, -270, 0, "Escape");
  assert.deepEqual(await values("range-slider"), [300, 900]);
  await page.mouse.move(upperX, upperY);
  await page.mouse.down();
  await page.mouse.move(upperX - 270, upperY);
  await page.waitForFunction(() =>
    document.querySelectorAll("[data-demo=range-slider] input")[1].valueAsNumber === 420,
    { timeout: 2000 },
  );
  await page.mouse.move(upperX, upperY);
  await page.mouse.up();
  assert.deepEqual(await values("range-slider"), [300, 900]);
  // center() scrolls the page. Measure the lower grip after positioning
  // the upper one so neither drag uses stale viewport coordinates.
  const [lowerX, lowerY] = await center("[data-range-thumb='0']");
  await drag(lowerX, lowerY, 200, 0, "Escape");
  assert.deepEqual(await values("range-slider"), [300, 900]);
  await drag(lowerX, lowerY, 200, 0);
  assert.deepEqual(await values("range-slider"), [780, 900]);
  await page.keyboard.press("Tab");
  await page.keyboard.press("End");
  assert.deepEqual(await values("range-slider"), [780, 1200]);
  await page.keyboard.press("Home");
  assert.deepEqual(await values("range-slider"), [780, 900]);
  await visit("/effects/nav-indicator", tabs);
  assert.equal(await page.$("[data-ink]"), null);
  await visit("/effects/nav-indicator?ink=1&duration=500", "[data-ink]");
  const [nx, ny] = await center(tabs);
  await drag(nx, ny, 85, 0, "Escape");
  assert.equal(await selected(), 0);
  await page.focus(tabs);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("End");
  await page.waitForFunction(() =>
    document.querySelector("[data-ink]").style.clipPath.startsWith("path"),
  );
  await page.waitForFunction(() => {
    const dot = document.querySelector("[data-ink]").getBoundingClientRect();
    const tab = document
      .querySelector("[data-demo=nav-indicator] [aria-selected=true]")
      .getBoundingClientRect();
    return dot.width === 8 && Math.abs(dot.x + 4 - tab.x - tab.width / 2) < 1;
  });
  assert.equal(await selected(), 3);
  await setReducedMotion(true);
  await page.keyboard.press("Home");
  assert.equal(await selected(), 0);
  assert.equal(await page.$eval("[data-ink]", (el) => el.style.transform), "");
  await setReducedMotion(false);
  console.log(
    "PASS slider limits, refresh lock, dial seam, ink retargeting, keyboard and cancellation",
  );
  await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
}

try {
  await page.evaluateOnNewDocument((origin) => {
    if (location.origin !== origin || window !== window.top) return;
    localStorage.setItem("fc-locale", "en");
    localStorage.setItem("fc-theme", "dark");
  }, new URL(base).origin);
  await setReducedMotion(false);
  await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
  await verifyControls();
  await visit("/effects", "[data-effect-card=swipe-stack]");
  for (const slug of slugs) {
    const card = `[data-effect-card=${slug}]`;
    await center(card);
    await page.waitForSelector(`${card} [data-demo=${slug}]`);
    const offset = await page.$eval(
      card,
      (node, slug) => {
        const box = node.firstElementChild.getBoundingClientRect();
        const demo = node.querySelector(`[data-demo=${slug}]`).getBoundingClientRect();
        return Math.abs((demo.left + demo.right - box.left - box.right) / 2);
      },
      slug,
    );
    assert.ok(offset < 2, `${slug} off-center by ${offset}px`);
  }
  for (const slug of slugs) {
    const selector = `[data-demo=${slug}]`;
    await visit(`/effects/${slug}`, selector);
    const [x, y] = await center(selector);
    assert.ok(
      await page.evaluate(
        (x, y, selector) => Boolean(document.elementFromPoint(x, y)?.closest(selector)),
        x,
        y,
        selector,
      ),
      `${slug} preview obscured`,
    );
  }
  console.log("PASS mobile library and five previews");

  const stepper = '[data-demo="drag-stepper"]';
  const spin = `${stepper} [role=spinbutton]`;
  const quantity = () => page.$eval(spin, (el) => Number(el.getAttribute("aria-valuenow")));
  await visit("/effects?category=text&q=drag-stepper", spin);
  const [sx, sy] = await center(spin);
  await page.touchscreen.touchStart(sx, sy);
  await page.touchscreen.touchMove(sx + 50, sy);
  await page.touchscreen.touchEnd();
  assert.equal(await quantity(), 6);
  assert.equal(new URL(page.url()).pathname, "/effects");
  console.log("PASS drag stepper touch input on the library card");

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
  await page.$eval(stack + " button", (button) => { button.style.transform = "scale(.6)"; });
  const [stackX, stackY] = await center(stack + " button");
  await page.touchscreen.touchStart(stackX + 30, stackY);
  await page.touchscreen.touchMove(stackX - 30, stackY);
  await delay(180);
  await page.touchscreen.touchEnd();
  await page.waitForFunction(() =>
    document.querySelector("[data-demo=swipe-stack] [role=status]").textContent.includes("3/3"),
    { timeout: 3000 },
  );
  console.log("PASS touch return and single-card swipe");

  await page.setViewport({ width: 1366, height: 840 });
  await visit("/effects/drag-stepper", spin);
  const [cx, cy] = await center(spin);
  async function dragCount(dx, cancelKey) {
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + dx, cy);
    if (cancelKey) await page.keyboard.press(cancelKey);
    await page.mouse.up();
    return quantity();
  }
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 32, cy);
  await page.waitForFunction(() => {
    const rail = document.querySelector("[data-demo=drag-stepper] [role=spinbutton]");
    const handle = rail.querySelector("[data-stepper-handle]").getBoundingClientRect();
    const box = rail.getBoundingClientRect();
    return Math.abs(handle.x + handle.width / 2 - (box.x + box.width / 2 + 32)) < 1;
  }, { timeout: 2000 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.equal(await quantity(), 5);
  console.log("PASS thumb grip, pull reversal, center crossing, collision and stepper position");
  assert.equal(await dragCount(31), 5);
  assert.equal(await dragCount(32), 6);
  assert.equal(await dragCount(-32), 5);
  assert.equal(await dragCount(60, "Escape"), 5);
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx - 50, cy);
  await page.$eval(spin, (el) => el.blur());
  await page.mouse.up();
  assert.equal(await quantity(), 5);
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 55, cy);
  assert.equal(await quantity(), 5);
  assert.equal(await page.$eval(spin, (el) => el.innerText.trim()), "6");
  await page.mouse.move(cx + 10, cy);
  await page.mouse.up();
  assert.equal(await quantity(), 5);
  await page.focus(spin);
  await page.keyboard.press("End");
  assert.equal(await quantity(), 99);
  assert.ok(await page.$(`${stepper} button[aria-label="Increase quantity"]:disabled`));
  await page.keyboard.press("Home");
  assert.equal(await quantity(), 0);
  assert.ok(await page.$(`${stepper} button[aria-label="Decrease quantity"]:disabled`));
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await page.keyboard.press("Enter");
  assert.equal(await quantity(), 3);
  await setReducedMotion(true);
  assert.equal(await dragCount(35), 4);
  assert.equal(
    await page.$eval(
      `${spin} [data-stepper-handle]`,
      (el) => getComputedStyle(el).transitionProperty,
    ),
    "none",
  );
  await setReducedMotion(false);
  console.log("PASS stepper threshold, reversal, Escape, keyboard, limits and reduced motion");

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
  await page.keyboard.down("ArrowUp");
  await page.keyboard.up("ArrowLeft");
  await delay(600);
  await waitForTilt(true);
  await page.keyboard.up("ArrowUp");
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
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.waitForSelector(dock + " button:last-of-type[aria-pressed=true]");
  await page.keyboard.press("ArrowRight");
  assert.ok(await page.$eval(dock + " button", (node) => node === document.activeElement));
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
  await page.waitForFunction(() => !document.querySelector("[data-demo=text-scramble] .invisible"));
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
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  assert.equal(await page.$eval(like, (el) => el.ariaPressed), "false");
  await page.click(like);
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
