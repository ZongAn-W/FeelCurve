import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import puppeteer from "puppeteer-core";

// VERIFY_BASE=http://localhost:3000 node packages/web/scripts/verify-library-layout.mjs
const base = new URL(process.env.VERIFY_BASE ?? "http://localhost:3000");
assert.ok(["127.0.0.1", "localhost"].includes(base.hostname));
const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
assert.ok(executablePath, "Set CHROME_PATH to a Chromium browser");
const browser = await puppeteer.launch({ headless: true, executablePath, args: ["--disable-gpu"] });
const list = "[data-library-layout]";
const group = 'button[aria-pressed][aria-controls="effect-results"]';
const sort = '#effects [role="combobox"]';
const search = "#effect-search";
const directory = "[data-effect-directory]";
const errors = [];

async function checkDirectory(page, centered = true) {
  await page.waitForSelector(directory, { visible: true });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const result = await page.$eval(directory, (panel, group) => {
    const buttons = [...document.querySelectorAll(group)];
    const selected = buttons.find((item) => item.getAttribute("aria-pressed") === "true");
    const links = [...panel.children];
    const cards = [...document.querySelectorAll("[data-effect-card]")];
    const header = document.querySelector("header").getBoundingClientRect().bottom;
    const shown = cards.filter((card) => {
      const rect = card.getBoundingClientRect();
      return rect.bottom > header && rect.top < innerHeight;
    });
    const active = links.filter((link) => link.hasAttribute("data-visible"));
    const first = active[0];
    const last = active.at(-1);
    const ideal = (first.offsetTop + last.offsetTop + last.offsetHeight - panel.clientHeight) / 2;
    return {
      placed: selected.nextElementSibling === panel.parentElement && document.querySelectorAll("[data-effect-directory]").length === 1,
      bottom: innerHeight - selected.parentElement.getBoundingClientRect().bottom,
      match: cards.length === links.length && links.every((link, i) => {
        const title = cards[i].querySelector("[data-effect-link]");
        return link.href === title.href && link.textContent === title.textContent &&
          link.dataset.directoryLink === cards[i].dataset.effectCard;
      }),
      visible: shown.map((card) => card.dataset.effectCard),
      highlighted: active.map((link) => link.dataset.directoryLink),
      distance: Math.abs(panel.scrollTop - Math.max(0, Math.min(ideal, panel.scrollHeight - panel.clientHeight))),
    };
  }, group);
  assert.ok(result.placed && result.match);
  assert.deepEqual(result.highlighted, result.visible);
  if (centered) assert.ok(result.distance <= 18, `Off center by ${result.distance}px`);
  assert.ok(Math.abs(result.bottom - 16) < 2, `Bottom gap ${result.bottom}px`);
}

async function headerGeometry(page) {
  const padding = await page.$eval("header .shell > :last-child > :last-child a", (button) => {
    const box = button.getBoundingClientRect();
    const text = [...button.children].find((span) => span.offsetWidth).getBoundingClientRect();
    return [text.left - box.left, box.right - text.right];
  });
  assert.deepEqual(padding, [8, 8], "The action background must hug the visible label");
  return page.$eval("header .shell", (bar) =>
    [bar, bar.querySelector("nav"), ...bar.lastElementChild.children].map((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return [x, y, width, height];
    }));
}

async function checkScrollAndOpen(page) {
  await scrollToTopOffset(page, -820, "sidebar");
  await checkDirectory(page);
  const before = await page.evaluate(() => scrollY);
  await page.hover(directory);
  await page.mouse.wheel({ deltaY: 80 });
  await page.waitForFunction((y) => scrollY > y, {}, before);
  await checkDirectory(page, false);
  const after = await page.evaluate(() => scrollY);
  await page.mouse.wheel({ deltaY: -80 });
  await page.waitForFunction((y) => scrollY < y, {}, after);
  await checkDirectory(page, false);
  await page.focus(directory + ' [tabindex="0"]');
  await page.keyboard.press("End");
  await page.waitForSelector("[data-directory-link]:last-child[data-visible]");
  await page.keyboard.press("Home");
  await page.waitForSelector("[data-directory-link]:first-child[data-visible]");
  await page.$eval(directory, (el) => { el.scrollTop = (el.scrollHeight - el.clientHeight) * 0.92; });
  await page.waitForFunction(() => scrollY > document.documentElement.scrollHeight * 0.8);
  await checkDirectory(page, false);
  const link = directory + ' [tabindex="0"]';
  // Wait for the viewport and its hit target to agree after a long jump.
  await page.waitForFunction((selector) => {
    const a = document.querySelector(selector);
    const rect = a.getBoundingClientRect();
    return document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2) === a;
  }, {}, link);
  const { y, href } = await page.$eval(link, (a) => ({ y: scrollY, href: a.href }));
  const header = await headerGeometry(page);
  await page.locator(link).click();
  await page.waitForFunction((href) => location.href === href, {}, href).catch((error) => {
    throw new Error(`Expected ${href}, reached ${page.url()}`, { cause: error });
  });
  const active = '[data-workbench-directory] [data-directory-link][aria-current="page"]';
  await page.waitForSelector(active, { visible: true });
  assert.deepEqual(await headerGeometry(page), header, "Header shifted on entering workbench");
  assert.ok(await page.$eval(active, (link) => {
    const nav = link.parentElement;
    return link.textContent === document.querySelector("main h1").textContent &&
      Math.abs(link.offsetTop + link.offsetHeight / 2 - nav.scrollTop - nav.clientHeight / 2) <= link.offsetHeight / 2 + 1;
  }));
  await page.goBack();
  await page.waitForSelector("#effects " + directory, { visible: true });
  await page.waitForFunction((y) => Math.abs(scrollY - y) < 2, {}, y);
  assert.deepEqual(await headerGeometry(page), header, "Header shifted on leaving workbench");
  await checkDirectory(page);
}

async function checkAllResults(page) {
  const { count, cards, links, more } = await page.evaluate((group) => ({
    count: Number(document.querySelector(group + '[aria-pressed="true"]').lastElementChild.textContent),
    cards: document.querySelectorAll("[data-effect-card]").length,
    links: new Set([...document.querySelectorAll("[data-effect-link]")].map((a) => a.dataset.effectLink)).size,
    more: !!document.querySelector('button[aria-controls="effect-results"]:not([aria-pressed])'),
  }), group);
  assert.equal(cards, count);
  assert.equal(links, count);
  assert.equal(more, false);
}

async function scrollToTopOffset(page, top, expected) {
  await page.$eval(list, (el, y) => {
    window.scrollBy({ top: el.getBoundingClientRect().top - y, behavior: "instant" });
  }, top);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await page.waitForSelector(`[data-library-layout="${expected}"]`);
  const actual = await page.$eval(list, (el) => el.getBoundingClientRect().top);
  assert.ok(Math.abs(actual - top) < 2, `List moved from ${top} to ${actual}`);
}

async function checkGeometry(page, columns, sidebar) {
  const { cards, tools, overflow, header } = await page.evaluate((group) => {
    const boxes = (selector) => [...document.querySelectorAll(selector)].map((el) => el.getBoundingClientRect().toJSON());
    return {
      cards: boxes("[data-effect-card]"),
      tools: [...boxes('#effects [role="search"]'), ...boxes('#effects [role="combobox"]'), ...boxes(group)],
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      header: document.querySelector("header").getBoundingClientRect().bottom,
    };
  }, group);
  assert.equal(overflow, false);
  assert.equal(cards.filter((card) => Math.abs(card.top - cards[0].top) < 1).length, columns);
  assert.equal(tools.length, 8);
  if (sidebar) {
    assert.ok(tools[0].top >= header);
    for (const [i, tool] of tools.entries()) {
      assert.ok(Math.abs(tool.width - 200) < 1 && Math.abs(cards[0].left - tool.right - 24) < 1);
      if (i > 0) assert.ok(tool.top > tools[i - 1].bottom, `Control ${i} overlaps its predecessor`);
    }
  } else {
    for (const button of tools.slice(3)) assert.ok(Math.abs(button.top - tools[2].top) < 1);
  }
}

// Sample actual geometry between frames so a fade into an empty gap cannot
// pass as an accordion. Check both directions and a simultaneous handoff.
async function checkFold(page, phase) {
  await page.waitForFunction((phase, group) => {
    const list = document.querySelector("[data-library-layout]");
    if (list.dataset.folding !== (phase === "close" ? "closing" : "opening")) return false;
    if (list.querySelector("[data-moving]")) return false;
    const slots = [...list.querySelectorAll("[data-directory-slot]")];
    const active = slots.find((slot) => !slot.inert);
    const full = active.firstElementChild.offsetHeight;
    if (active.offsetHeight < 1 || active.offsetHeight >= full) return false;
    const pills = [...list.querySelectorAll(group)];
    const left = list.getBoundingClientRect().left;
    const controls = [...pills, list.querySelector('[role="search"]'), list.querySelector('[role="combobox"]')];
    if (controls.some((item) => Math.abs(item.getBoundingClientRect().left - left) > 1)) return false;
    const span = pills.at(-1).getBoundingClientRect().bottom - pills[0].getBoundingClientRect().top;
    if (phase === "switch") {
      return slots.length === 2 && slots.every((slot) => slot.offsetHeight > 0) &&
        Math.abs(slots[0].offsetHeight + slots[1].offsetHeight - full) < 2 &&
        Math.abs(span - (6 * 38 + full)) < 2;
    }
    return slots.length === 1 && Math.abs(span - (6 * 38 - 6 + active.offsetHeight)) <= 7;
  }, { timeout: 3000 }, phase, group);
}

async function verify(lang, reduced) {
  const page = await browser.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat/i.test(message.text())) errors.push(message.text());
  });
  const viewport = lang === "zh" ? { width: 1440, height: 900 } : { width: 1201, height: 480 };
  await page.setViewport(viewport);
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await page.evaluateOnNewDocument((lang) => {
    localStorage.setItem("fc-locale", lang);
    localStorage.setItem("fc-theme", lang === "en" ? "light" : "dark");
  }, lang);
  await page.goto(new URL("/effects", base).href, { waitUntil: "networkidle2" });
  await page.waitForFunction((lang) => document.documentElement.lang.startsWith(lang), {}, lang);
  await page.evaluate(() => document.fonts.ready);
  if (reduced) {
    // The toolbar must respond to preference changes without a reload.
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  }
  await checkGeometry(page, 4, false);
  await page.waitForSelector(directory, { hidden: true });
  await checkAllResults(page);
  const input = await page.waitForSelector(search);
  await input.focus();
  await scrollToTopOffset(page, 76, "row");
  const searchLeft = () => page.$eval('#effects [role="search"]', (el) => el.getBoundingClientRect().left);
  const start = await searchLeft();
  await scrollToTopOffset(page, 71, "sidebar");
  if (!reduced) {
    const end = await page.$eval(list, (el) => el.getBoundingClientRect().left);
    await page.waitForFunction((start, end) => {
      const x = document.querySelector('#effects [role="search"]').getBoundingClientRect().left;
      return x > end + 1 && x < start - 1;
    }, { timeout: 1000 }, start, end);
  } else {
    await checkGeometry(page, 3, true);
  }
  await scrollToTopOffset(page, 107, "row");
  if (!reduced) await wait(100);
  await scrollToTopOffset(page, 71, "sidebar");
  if (lang === "zh" && !reduced) await checkFold(page, "open");
  await waitForRest(page);
  await checkGeometry(page, 3, true);
  assert.ok(await input.evaluate((el) => document.activeElement === el));
  if (lang === "zh") await checkDirectory(page);
  else await page.waitForSelector(directory, { hidden: true });
  await scrollToTopOffset(page, 102, "sidebar");
  if (lang === "zh" && !reduced) {
    await scrollToTopOffset(page, 107, "sidebar");
    await checkFold(page, "close");
    await scrollToTopOffset(page, 71, "sidebar");
    await waitForRest(page);
    await checkDirectory(page);
  }
  await scrollToTopOffset(page, 107, "row");
  await waitForRest(page);
  await checkGeometry(page, 4, false);
  await scrollToTopOffset(page, -150, "sidebar");
  await waitForRest(page);
  await checkGeometry(page, 3, true);

  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForFunction((group) => {
    const bottom = [...document.querySelectorAll(group)].at(-1).getBoundingClientRect().bottom;
    return bottom < document.querySelector("footer").getBoundingClientRect().top;
  }, {}, group);
  await page.waitForSelector("[data-effect-card]:last-child [data-demo]");
  await scrollToTopOffset(page, -150, "sidebar");
  await page.click(group + ":nth-of-type(2)");
  await page.waitForFunction(() => location.search.includes("category=buttons") && !location.search.includes("batches"));
  await page.waitForSelector(group + ':nth-of-type(2)[aria-pressed="true"]');
  if (lang === "zh" && !reduced) await checkFold(page, "switch");
  await waitForRest(page);
  await checkAllResults(page);
  await checkGeometry(page, 3, true);
  if (lang === "zh") await checkDirectory(page);
  await page.click(sort);
  const menu = await page.waitForSelector('#effects [role="listbox"]:not([hidden])');
  const bounds = await menu.boundingBox();
  assert.ok(bounds && bounds.x >= 0 && bounds.y + bounds.height <= viewport.height);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForSelector(sort + '[value="recent"]');
  await checkAllResults(page);
  if (lang === "zh") await checkDirectory(page);
  await page.goBack();
  await page.waitForSelector(sort + '[value="recommended"]');
  await page.focus(search);
  await page.keyboard.sendCharacter("no-such-effect-987654");
  await page.waitForSelector("#effect-results h2");
  assert.equal(await page.$(directory), null);
  assert.ok(await input.evaluate((el) => document.activeElement === el));
  await page.click("#effect-results button");
  await page.waitForSelector("[data-effect-card]");
  assert.equal(new URL(page.url()).search, "");
  await checkGeometry(page, 3, true);

  await page.setViewport({ width: 1440, height: 768 });
  await scrollToTopOffset(page, 71, "sidebar");
  await page.focus(search);
  await page.keyboard.sendCharacter("magnetic-button");
  await page.waitForSelector("[data-directory-link]:only-child");
  assert.ok(await page.$eval(directory, (panel) => panel.offsetHeight < 50));
  await page.keyboard.press("Escape");
  await page.waitForSelector("[data-directory-link]:nth-child(2)");
  for (const index of [3, 4, 5, 6, 2, 1]) {
    const pill = group + `:nth-of-type(${index})`;
    await page.click(pill);
    await page.waitForSelector(pill + '[aria-pressed="true"]');
    await waitForRest(page);
    await checkDirectory(page);
  }
  await checkScrollAndOpen(page);

  for (const [width, height, columns] of [[1440, 479, 4], [1200, 800, 3], [390, 844, 1]]) {
    await page.setViewport({ width, height });
    await scrollToTopOffset(page, -100, "row");
    await checkGeometry(page, columns, false);
    await page.waitForSelector(directory, { hidden: true });
    await checkAllResults(page);
  }
  await page.close();
  console.log("PASS", lang, { reduced });
}

async function checkLibraryResume() {
  const page = await browser.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewport({ width: 1440, height: 900 });
  const home = 'header nav a[href="/"]';
  const library = 'header nav a[href="/effects"]';
  await page.goto(new URL("/effects?category=layout&sort=recent", base).href, { waitUntil: "networkidle2" });
  await page.evaluate(() => document.fonts.ready);
  await page.click(home);
  await page.waitForFunction(() => location.pathname === "/");
  await page.click(library);
  await page.waitForSelector(sort + '[value="recent"]');
  await waitForRest(page);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await scrollToTopOffset(page, 71, "sidebar");
  await waitForRest(page);
  await scrollToTopOffset(page, -4260, "sidebar");
  await waitForRest(page);
  const view = () => page.evaluate(() => ({
    y: scrollY,
    directory: document.querySelector("[data-effect-directory]").scrollTop,
    cards: [...document.querySelectorAll("[data-directory-link][data-visible]")].map((a) => a.dataset.directoryLink),
  }));
  await checkDirectory(page);
  const original = await view();
  for (const destination of [home, 'header nav a[href="/#method"]']) {
    await page.click(destination);
    await page.waitForFunction(() => location.pathname === "/");
    await page.waitForSelector(library, { visible: true });
    await page.click(library);
    await page.waitForFunction((y) => location.pathname === "/effects" && Math.abs(scrollY - y) < 2, {}, original.y);
    await waitForRest(page);
    await checkDirectory(page);
    assert.deepEqual(await view(), original);
    assert.equal(new URL(page.url()).searchParams.get("category"), "layout");
    assert.equal(new URL(page.url()).searchParams.get("sort"), "recent");
  }
  // A deliberate category change overrides the remembered visit.
  await page.click(home);
  await page.waitForFunction(() => location.pathname === "/");
  await page.locator('footer a[href="/effects?category=text"]').click();
  await page.waitForSelector('#effect-results [data-effect-card="staggered-text"]');
  assert.equal(new URL(page.url()).searchParams.get("category"), "text");
  await page.close();
  console.log("PASS library resume");
}

async function checkWorkbench() {
  const page = await browser.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(new URL("/effects/magnetic-button?pull=32", base).href, { waitUntil: "networkidle2" });
  const panel = "[data-workbench-directory]";
  const active = panel + ' [data-directory-link][aria-current="page"]';
  const pull = 'main input[type="range"][max="36"]';
  await page.waitForFunction((s) => document.querySelector(s)?.value === "32", {}, pull);
  const original = page.url();
  await page.click(active);
  await page.hover(directory);
  await page.mouse.wheel({ deltaY: 160 });
  await page.waitForFunction((s) => document.querySelector(s).scrollTop > 0, {}, directory);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  const footerGap = await page.$eval("#workbench-effects", (categories) => {
    const footer = [...document.querySelectorAll("footer")].at(-1);
    return footer.getBoundingClientRect().top - categories.getBoundingClientRect().bottom;
  });
  assert.ok(footerGap >= 64, `Workbench sidebar is only ${footerGap}px above the footer`);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.click('#workbench-effects > button:nth-of-type(2)');
  await waitForRest(page);
  await page.focus(search);
  await page.keyboard.sendCharacter("no-such-effect-987654");
  await page.waitForSelector(panel + ' [role="status"]');
  await page.keyboard.press("Escape");
  await page.waitForSelector(active);
  await page.click(panel + ' [role="combobox"]');
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.focus(search);
  await page.keyboard.sendCharacter("jelly-toggle");
  await page.waitForSelector('[data-directory-link="jelly-toggle"]:only-child');
  assert.equal(page.url(), original);
  assert.equal(await page.$eval(pull, (el) => el.value), "32");
  await page.click('[data-directory-link="jelly-toggle"]');
  await page.waitForSelector(active + '[data-directory-link="jelly-toggle"]');
  await page.waitForSelector(panel + ' [role="combobox"][value="recent"]');
  assert.equal(await page.$eval(search, (el) => el.value), "jelly-toggle");
  assert.equal(await page.$eval('#workbench-effects > button:nth-of-type(2)', (el) => el.ariaPressed), "true");
  assert.ok(!new URL(page.url()).searchParams.has("q"));
  for (const [width, height] of [[1201, 768], [1200, 800], [1440, 528], [390, 844]]) {
    await page.setViewport({ width, height });
    const visible = width > 1200 && height >= 529;
    assert.equal(await page.$eval(panel, (el) => el.offsetWidth), visible ? 200 : 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.setViewport({ width: 1440, height: 900 });
  await page.click('main nav a[href="/effects"]');
  await page.waitForSelector('#effects [data-effect-card="jelly-toggle"]:only-child');
  assert.equal(await page.$eval(search, (el) => el.value), "jelly-toggle");
  assert.equal(new URL(page.url()).searchParams.get("category"), "buttons");
  assert.equal(new URL(page.url()).searchParams.get("sort"), "recent");

  // Change the selected effect in the directory, then use the top-right CTA.
  await page.locator('#effects [data-directory-link="jelly-toggle"]').click();
  await page.waitForSelector(active);
  await page.focus(search);
  await page.keyboard.press("Escape");
  await page.click("#workbench-effects > button:nth-of-type(5)");
  await waitForRest(page);
  const target = await page.$eval(panel + " [data-directory-link]:nth-child(44)", (link) => {
    link.parentElement.scrollTop = link.offsetTop - 120;
    return link.dataset.directoryLink;
  });
  const name = `[data-directory-link="${target}"]`;
  await page.locator(panel + " " + name).click();
  await page.waitForSelector(active + name);
  await page.click('header a[href="/effects"][aria-label]');
  await page.waitForSelector("#effects " + name + "[data-visible]");
  await checkDirectory(page);
  assert.equal(new URL(page.url()).searchParams.get("category"), "layout");
  assert.equal(new URL(page.url()).searchParams.get("sort"), "recent");
  const rect = await page.$eval(`[data-effect-card="${target}"]`, (card) => card.getBoundingClientRect().toJSON());
  assert.ok(Math.abs(rect.top + rect.height / 2 - (900 + 73) / 2) < 2);

  // A scroll in the workbench can move the selected name out of view.
  // Back should follow the new range instead of the original pixel offset.
  await page.locator("#effects " + name).click();
  await page.waitForSelector(active + name);
  const middle = await page.$eval(panel + " [data-directory-link]:nth-child(16)", (link) => {
    link.parentElement.scrollTop = link.offsetTop + (link.offsetHeight - link.parentElement.clientHeight) / 2;
    return link.dataset.directoryLink;
  });
  await page.goBack();
  const restored = `#effects [data-directory-link="${middle}"][data-visible]`;
  await page.waitForSelector(restored);
  await wait(800);
  assert.ok(await page.$(restored));
  await checkDirectory(page);
  await page.close();
  console.log("PASS workbench directory");
}

async function waitForRest(page) {
  await page.waitForFunction(() => !document.querySelector("[data-moving], [data-folding]"));
  assert.equal(await page.$("[data-directory-slot][inert]"), null);
}

try {
  await verify("zh", false);
  await verify("en", false);
  await verify("en", true);
  await checkLibraryResume();
  await checkWorkbench();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
