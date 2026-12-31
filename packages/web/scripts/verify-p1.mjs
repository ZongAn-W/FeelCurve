// VERIFY_BASE must point at a local production build.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const base = new URL(process.env.VERIFY_BASE ?? "http://127.0.0.1:3158").origin;
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname));
const { effects } = await (await fetch(base + "/catalog.json")).json();
const entry = slug => effects.find(e => e.slug === slug);
const output = path.join(fileURLToPath(new URL("../../../output", import.meta.url)), "p1-" + Date.now());
fs.mkdirSync(output, { recursive: true });
const marker = crypto.randomUUID();
const executablePath = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"]
  .find(p => p && fs.existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true });
const errors = [];
const preset = id => '[data-preset="' + id + '"]';
const active = '[data-preset][aria-pressed=true]';
const lang = 'header button:is([aria-label="Switch to English"],[aria-label="切换到中文"])';
const theme = 'header button:is([aria-label*="theme"],[aria-label$="主题"])';
const pull = 'input[type=range][max="36"]';
const curve = 'details svg[role=img] path';
const text = (page, selector) => page.$eval(selector, el => el.innerText);
const contentText = (page, selector) => page.$eval(selector, el => el.textContent);
const clip = page => page.evaluate(() => navigator.clipboard.readText());
const center = (page, s) => page.$eval(s, el => el.scrollIntoView({ block: "center", behavior: "instant" }));
const shot = (page, id) => page.screenshot({ path: path.join(output, id + ".png") });
async function open(mobile = false) {
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", req => {
    if (new URL(req.url()).pathname === "/catalog.json") errors.push("unexpected catalog request");
    if ((req.url() + req.postData() + JSON.stringify(req.headers())).includes(marker)) errors.push("request leaked");
  });
  page.on("console", m => { if (m.text().includes(marker)) errors.push("log leaked"); });
  await page.setViewport({ width: mobile ? 390 : 1440, height: mobile ? 844 : 960, isMobile: mobile, hasTouch: mobile });
  await page.evaluateOnNewDocument(() => {
    window.events = [];
    window.umami = { track: (...args) => window.events.push(args) };
  });
  return page;
}
async function visit(page, slug) {
  await page.goto(base + "/effects/" + slug, { waitUntil: "networkidle2" });
  assert.equal(await page.$$eval("h1", els => els.length), 1);
  await page.evaluate(() => document.fonts.ready);
}
async function choose(page, id) {
  const s = preset(id);
  await center(page, s);
  if (page.viewport().hasTouch) await page.tap(s);
  else await page.click(s);
  await page.waitForSelector(s + "[aria-pressed=true]");
}
async function checkFiles(page, expected, variant) {
  const folder = path.join(output, variant + expected.pull);
  fs.mkdirSync(folder);
  const session = await page.createCDPSession();
  await session.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: folder });
  const trigger = "#effect-output header button[aria-expanded]";
  const item = i => trigger + " + div button:nth-of-type(" + i + ")";
  const links = entry("magnetic-button").links;
  const url = kind => {
    const u = new URL(new URL(links[kind]).pathname, base);
    for (const [k, v] of Object.entries({ ...expected, stack: "vue", variant, lang: "en" })) {
      u.searchParams.set(k, String(typeof v === "boolean" ? Number(v) : v));
    }
    return u.href;
  };
  const data = await (await fetch(url("spec"))).json();
  assert.deepEqual(data.params, expected);
  assert.ok(data.prompt.includes(expected.pull + "px"));
  assert.equal(data.prompt, await (await fetch(url("prompt"))).text());
  await center(page, trigger);
  await page.click(trigger);
  await page.click(item(3));
  await wait(100);
  assert.equal(await clip(page), url("prompt"));
  await page.keyboard.press("Escape");
  for (const [index, ext] of [[1, "md"], [2, "json"], [4, "all"]]) {
    await page.click(trigger);
    await page.click(item(index));
    const file = path.join(folder, ext === "all" ? "magnetic-button-prompts.md" :
      "magnetic-button.vue." + variant + ".en." + ext);
    for (let i = 0; i < 100 && !fs.existsSync(file); i++) await wait(50);
    const body = fs.readFileSync(file, "utf8");
    assert.ok(!body.includes(marker));
    if (ext === "json") assert.deepEqual(JSON.parse(body), data);
    else if (ext === "md") assert.equal(body, data.prompt);
    else assert.ok(body.includes(data.prompt));
  }
  await session.detach();
}

async function magnetic(page) {
  await visit(page, "magnetic-button?pull=32");
  assert.equal(await page.$(active), null);
  await visit(page, "magnetic-button");
  assert.equal(await page.$eval(pull, el => el.value), "16");
  await choose(page, "bold");
  await page.focus(preset("default"));
  await page.keyboard.press("Space");
  await page.waitForSelector(preset("default") + "[aria-pressed=true]");
  await choose(page, "subtle");
  await page.click("section:has([data-preset]) h2 + button");
  await page.waitForSelector(preset("default") + "[aria-pressed=true]");
  assert.equal(await page.$eval(pull, el => el.value), "16");
  const initialCurve = await page.$eval(curve, el => el.getAttribute("d"));
  const shifts = [];
  for (const id of ["subtle", "default", "bold"]) {
    await choose(page, id);
    const button = '[data-demo=magnetic-button] button';
    await center(page, button);
    const rect = await page.$eval(button, b => b.parentElement.getBoundingClientRect().toJSON());
    await page.mouse.move(rect.x + rect.width / 2 + 70, rect.y + rect.height / 2);
    await wait(680);
    shifts.push(await page.$eval(button, b => new DOMMatrix(getComputedStyle(b).transform).m41));
    await page.mouse.move(5, 5);
    await wait(650);
    assert.ok(Math.abs(await page.$eval(button, b => new DOMMatrix(getComputedStyle(b).transform).m41)) < 0.2);
  }
  console.log("Magnetic travel", shifts);
  assert.ok(shifts[2] > shifts[1] && shifts[1] > shifts[0] && shifts[0] > 0);
  await center(page, "main header");
  await page.select("main select", "vue");
  await page.click("main header [role=group]:nth-of-type(2) button:last-child");
  await page.waitForFunction(() => new URL(location.href).searchParams.get("lang") === "en");
  await page.click(lang);
  await page.waitForSelector("html[lang^=en]");
  assert.match(await text(page, "[data-prompt-target]"), /Vue 3 \+ Tailwind\s+File scope · components\/effects\/MagneticButton\.vue/);
  await page.click(lang);
  await page.waitForSelector("html[lang^=zh]");
  await page.click("[data-share-status]");
  await page.waitForSelector('[data-share-status="shared"]');
  const shared = await clip(page);
  const bold = entry("magnetic-button").presets[2].params;
  assert.equal(new URL(shared).searchParams.get("lang"), "en");
  const other = await open();
  await other.goto(shared, { waitUntil: "networkidle2" });
  await other.waitForSelector(preset("bold") + "[aria-pressed=true]");
  assert.equal(await other.$eval("main select", el => el.value), "vue");
  assert.deepEqual(await other.$$eval('main section:not([data-effect-preview]) input[type=range]',
    els => els.map(e => e.valueAsNumber)), Object.values(bold).filter(v => typeof v === "number"));
  const pathData = await other.$eval(curve, el => el.getAttribute("d"));
  assert.notEqual(initialCurve, pathData);
  assert.equal(pathData, await page.$eval(curve, el => el.getAttribute("d")));
  await other.close();
  await page.bringToFront();
  await checkFiles(page, bold, "full");
  await page.focus(pull);
  await page.keyboard.press("ArrowLeft");
  await page.waitForFunction(() => !document.querySelector("[data-preset][aria-pressed=true]"));
  assert.match(await text(page, "main"), /自定义/);
  await checkFiles(page, { ...bold, pull: 31 }, "full");
  await page.focus(pull);
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector(preset("bold") + "[aria-pressed=true]");
  await center(page, "main header");
  await page.focus("main header [role=group]:first-of-type button:last-child");
  await page.keyboard.press("Enter");
  await page.waitForSelector("[data-retrofit-source]");
  await page.focus("[data-retrofit-source]");
  await page.keyboard.sendCharacter(marker);
  await page.focus("#effect-output [role=tab]:first-child");
  await page.keyboard.press("ArrowRight");
  await page.focus("#effect-output summary");
  await page.keyboard.press("Space");
  await page.waitForSelector("#effect-output details[open]");
  await choose(page, "subtle");
  await page.click(lang);
  await page.waitForSelector("html[lang^=en]");
  assert.match(await text(page, "#effect-output details"), /MagneticButton.tsx/);
  assert.match(await text(page, "[data-prompt-target]"), /Edit only/);
  await page.focus("#effect-output [role=tab]:last-child");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await page.$eval("[data-retrofit-source]", t => t.value), marker);
  await center(page, "#effect-output header");
  await page.click("#effect-output [data-copy-status]");
  await page.waitForSelector('#effect-output [data-copy-status=copied]');
  assert.ok((await clip(page)).includes(marker));
  await checkFiles(page, entry("magnetic-button").presets[0].params, "retrofit");
  assert.ok(!JSON.stringify(await page.evaluate(() => [localStorage, sessionStorage, location.href, window.events])).includes(marker));
  assert.ok(!(await (await fetch(base + "/catalog.json")).text()).includes(marker));
  await page.focus("[data-related] a");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => location.pathname === "/effects/spotlight-card");
  assert.equal(page.url(), base + "/effects/spotlight-card");
  console.log("PASS presets, custom, share, curve, Vue, public downloads, privacy, related navigation");
}

async function interactions(page) {
  await visit(page, "nav-indicator?ink=1");
  await page.waitForSelector("[data-nav-indicator][data-ink=true]");
  for (const slug of ["staggered-text", "stagger-list"]) {
    await visit(page, slug);
    await page.focus("main section:not([data-effect-preview]) input[type=range]");
    await page.keyboard.press("ArrowRight");
    await page.evaluate(() => {
      for (const id of ["bold", "subtle", "bold", "default", "bold"]) {
        document.querySelector('[data-preset="' + id + '"]').click();
      }
    });
    await wait(280);
    const selector = slug === "stagger-list" ? "[data-stagger-index]" : "[data-effective-stagger]";
    const node = await page.$(selector);
    assert.equal(await node.evaluate(el => el.dataset.effectiveStagger || getComputedStyle(el).getPropertyValue("--stagger-rise")),
      slug === "stagger-list" ? "22px" : "65");
    await choose(page, "bold");
    await wait(220);
    assert.ok(await node.evaluate(el => el.isConnected), "replayed identical preset");
    assert.equal(new URL(page.url()).searchParams.get("stagger"), slug === "stagger-list" ? "55" : "65");
  }
  await visit(page, "range-slider");
  const range = "[data-demo=range-slider] input";
  const low = () => page.$eval(range, el => el.valueAsNumber);
  for (const { id, params } of entry("range-slider").presets) {
    await choose(page, id);
    await page.focus(range);
    await page.keyboard.press("ArrowRight");
    assert.equal(await low(), 300 + params.step);
    await page.keyboard.press("End");
    assert.equal(await low(), 900 - Math.ceil(params.minGap / params.step) * params.step);
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.valueAsNumber), 900);
    await page.keyboard.press("Home");
    assert.equal(await page.evaluate(() => document.activeElement.valueAsNumber), 900);
    const rail = await page.$eval(range, el => el.parentElement.parentElement.getBoundingClientRect().toJSON());
    await page.mouse.move(rail.x + rail.width * 0.65, rail.y + 62);
    await page.mouse.down();
    await page.mouse.move(rail.x + rail.width * 0.25, rail.y + 62, { steps: 6 });
    assert.equal(await low(), 300);
    await page.keyboard.press("Escape");
    await page.mouse.up();
    assert.equal(await low(), 780);
    await page.mouse.click(rail.x + rail.width * 0.25, rail.y + 62);
    assert.equal(await low(), 300);
  }
  await visit(page, "submit-button");
  await choose(page, "snappy");
  await center(page, "[data-phase=idle]");
  await page.click("[data-phase=idle]");
  await page.waitForSelector("[data-phase=shrinking]");
  await choose(page, "relaxed");
  await page.waitForSelector("[data-phase=loading]");
  await page.waitForSelector("[data-phase=success]");
  await page.waitForSelector("[data-phase=idle]");
  await visit(page, "like-burst");
  await choose(page, "bold");
  assert.equal(await page.$eval("[data-demo=like-burst]", el => el.ariaPressed), "false");
  await center(page, "[data-demo=like-burst]");
  await page.click("[data-demo=like-burst]");
  await page.waitForSelector("[data-particle]");
  assert.equal((await page.$$("[data-particle]")).length, 28);
  await visit(page, "pull-to-refresh");
  await choose(page, "slow-reset");
  assert.equal(await page.$eval("[data-demo=pull-to-refresh]", el => el.dataset.status), "idle");
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await visit(page, "hold-to-delete");
  for (const { id, params } of entry("hold-to-delete").presets) {
    await choose(page, id);
    const hold = "button[data-demo=hold-to-delete]";
    assert.equal(await page.$eval(hold + " rect", r => Number(r.getAttribute("stroke-width"))), params.ringWidth);
    await page.focus(hold);
    await page.keyboard.down("Space");
    await wait(220);
    assert.equal(await page.$eval(hold, b => b.dataset.state), "holding");
    await page.keyboard.up("Space");
    await page.waitForSelector(hold + "[data-state=idle]");
  }
  await visit(page, "scroll-text-reveal");
  await choose(page, "bold");
  assert.ok(await page.$eval("[data-scroll-scene]", el =>
    getComputedStyle(el).overflowY === "hidden" && [...el.querySelectorAll("p [aria-hidden] span")].every(s => s.style.opacity === "1")));
  console.log("PASS ink, replay bursts, range keys and cancellation, submit, like, refresh, hold, reduced motion");
}

async function guides(page) {
  const mobile = page.viewport().hasTouch;
  for (const slug of ["magnetic-button", "digit-roller", "scroll-text-reveal", "drag-stepper"]) {
    await visit(page, slug);
    const item = entry(slug);
    await choose(page, item.presets[2].id);
    await page.select("main select", "auto");
    for (let i = 0; i < 2; i++) {
      const locale = await page.evaluate(() => document.documentElement.lang.slice(0, 2));
      const before = await page.evaluate(() => document.documentElement.dataset.theme);
      assert.ok((await contentText(page, "[data-guide]")).includes(item.scenario[locale]));
      assert.match(await contentText(page, "[data-prompt-target]"), /Inspect|先检查/);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll("[data-preset],[data-related] a,[data-guide] details")].every(el => el.scrollWidth <= el.clientWidth + 1)));
      await center(page, "[data-guide]");
      await shot(page, slug + "-" + page.viewport().width + "-" + locale);
      await page.focus("main > section details:last-child summary");
      for (const target of item.relatedSlugs) {
        await page.keyboard.press("Tab");
        const node = await page.evaluate(() => {
          const a = document.activeElement;
          const r = a.getBoundingClientRect();
          return [a.getAttribute("href"), a.innerText, a.matches(":focus-visible"), r.height];
        });
        assert.equal(node[0], "/effects/" + target);
        assert.ok(node[1].includes(entry(target).name[locale]) && node[2] && node[3] >= 44);
      }
      await page.click(theme);
      await page.waitForFunction(prev => document.documentElement.dataset.theme !== prev, {}, before);
      await wait(480);
      await page.click(lang);
      await page.waitForFunction(prev => !document.documentElement.lang.startsWith(prev), {}, locale);
    }
    if (mobile && slug === "drag-stepper") {
      await center(page, "[role=spinbutton]");
      const r = await page.$eval("[role=spinbutton]", el => el.getBoundingClientRect().toJSON());
      const x = r.x + r.width / 2, y = r.y + r.height / 2;
      await page.touchscreen.touchStart(x, y);
      for (let step = 1; step <= 6; step++) {
        await page.touchscreen.touchMove(x + step * 9, y);
        await wait(35);
      }
      assert.equal(await page.$eval("[role=spinbutton]", el => el.ariaValueNow), "5");
      await page.touchscreen.touchEnd();
      await page.waitForSelector('[role=spinbutton][aria-valuenow="6"]');
      await wait(item.presets[2].params.returnMs + 80);
      // Use a real scroll gesture between the horizontal drag and the next tap.
      await page.touchscreen.touchStart(310, 715);
      for (let step = 1; step <= 8; step++) {
        await page.touchscreen.touchMove(310, 715 - step * 55);
        await wait(30);
      }
      await wait(140);
      await page.touchscreen.touchEnd();
    }
    await center(page, "[data-related] a");
    await wait(150);
    assert.ok(await page.$eval("[data-related] a", el => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }), slug);
    if (mobile) await page.tap("[data-related] a");
    else await page.click("[data-related] a");
    const destination = entry(item.relatedSlugs[0]);
    await page.waitForFunction(({ slug, name }) =>
      location.pathname === "/effects/" + slug &&
      document.querySelector("h1")?.textContent === name[document.documentElement.lang.slice(0, 2)],
      { polling: 100 }, destination);
    const language = await page.evaluate(() => document.documentElement.lang.slice(0, 2));
    assert.ok((await contentText(page, "[data-guide]")).includes(destination.scenario[language]));
    assert.equal(page.url(), base + "/effects/" + destination.slug);
  }
  console.log("PASS", page.viewport().width, "guides, themes, languages, links, focus", mobile ? "and simulated touch" : "");
}

try {
  console.log(await browser.version(), output);
  await browser.defaultBrowserContext().overridePermissions(base, ["clipboard-read", "clipboard-write"]);
  const page = await open();
  await magnetic(page);
  await interactions(page);
  await page.emulateMediaFeatures([]);
  await guides(page);
  await page.close();
  await guides(await open(true));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
