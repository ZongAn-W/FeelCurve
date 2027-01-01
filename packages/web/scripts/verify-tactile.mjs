// Exercise the eight controls together in the real library. No remote files or media.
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
assert.ok(executablePath, "Set CHROME_PATH");
const browser = await puppeteer.launch({ headless: true, executablePath });
const slugs =
  "paper-plane-send upload-progress hold-to-like notification-bell magnetic-knob waveform-seek slide-to-confirm light-pad".split(
    " ",
  );
try {
  const page = await browser.newPage();
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (/hydrated|hydration failed/i.test(m.text())) errors.push(m.text().slice(0, 240));
  });
  await page.setViewport({ width: 1440, height: 1000 });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("fc-locale", "en");
    localStorage.setItem("fc-theme", "dark");
  });
  await page.goto(new URL("/effects?q=Tactile+controls", base).href, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("html[lang^=en] [data-effect-card]");
  await page.evaluate(() => document.fonts.ready);
  await wait(400);
  const catalog = await page.$$eval("[data-effect-card]", (cards) =>
    cards.map((el) => el.dataset.effectCard),
  );
  assert.deepEqual(catalog.sort(), [...slugs].sort());
  async function control(slug, selector = "button") {
    const root = "[data-demo=" + slug + "]";
    const card = await page.waitForSelector("[data-effect-card=" + slug + "]");
    await card.evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
    await wait(150);
    return page.waitForSelector(root + (selector ? " " + selector : ""), { visible: true });
  }
  // Puppeteer's extra scroll before a click can put a library preview back to sleep.
  async function clickButton(button) {
    await page.waitForFunction((node) => {
      const r = node.getBoundingClientRect();
      return r.width > 0 && node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }, {}, button);
    const box = await button.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }
  const send = await control("paper-plane-send");
  await clickButton(send);
  await page.waitForFunction((n) => n.innerText.includes("Sent"), {}, send);
  const file = await control("upload-progress");
  await clickButton(file);
  await page.waitForFunction((n) => n.ariaLabel.includes("%"), {}, file);
  await file.press("Escape");
  assert.equal(await file.evaluate((n) => n.ariaLabel), "Start upload");
  const like = await control("hold-to-like");
  await like.focus();
  await page.keyboard.down("Space");
  await page.waitForFunction((n) => Number(n.querySelector("output").textContent) >= 3, {}, like);
  assert.ok(await like.evaluate((n) => n.querySelectorAll("svg")[1].getBoundingClientRect().width > 0));
  await page.keyboard.up("Space");
  const count = await like.$eval("output", (n) => n.value);
  await wait(350);
  assert.equal(await like.$eval("output", (n) => n.value), count);
  const bell = await control("notification-bell");
  await clickButton(bell);
  await clickButton(bell);
  assert.equal(await bell.evaluate((n) => n.ariaPressed), "false");
  const dial = await control("magnetic-knob", "");
  await dial.press("End");
  assert.equal(await dial.evaluate((n) => n.ariaValueNow), "12");
  await dial.press("Home");
  assert.equal(await dial.evaluate((n) => n.ariaValueNow), "0");
  const wave = await control("waveform-seek", "input");
  await wave.press("End");
  assert.equal(await wave.evaluate((n) => n.value), "100");
  const slide = await control("slide-to-confirm", "[role=slider]");
  const track = await page.$("[data-demo=slide-to-confirm]");
  const width = (await track.boundingBox()).width;
  for (const [distance, cancel, expected] of [
    [0.88, false, 0],
    [0.97, true, 0],
    [0.95, false, 100],
  ]) {
    const box = await slide.boundingBox();
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + (width - box.width - 8) * distance, y, { steps: 8 });
    if (cancel) await page.keyboard.press("Escape");
    await page.mouse.up();
    await wait(500);
    assert.equal(await slide.evaluate((n) => Number(n.ariaValueNow)), expected);
  }
  await slide.press("Home");
  assert.equal(
    await file.evaluate((n) => n.ariaLabel),
    "Start upload",
    "Canceled upload completed later",
  );
  const pad = await control("light-pad");
  await pad.press("ArrowRight");
  assert.match(await pad.evaluate((n) => n.ariaLabel), /4638K/);
  await pad.press("Enter");
  assert.match(await pad.evaluate((n) => n.ariaLabel), /4600K/);
  assert.equal(new URL(page.url()).pathname, "/effects");
  assert.deepEqual(errors, []);
  console.log("PASS", slugs.join(", "));
} finally {
  await browser.close();
}
