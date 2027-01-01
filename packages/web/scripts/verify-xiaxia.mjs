import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const base = new URL(process.env.VERIFY_BASE ?? "http://127.0.0.1:3100").origin;
const slugs = [
  "cart-updates",
  "color-fan",
  "hue-wheel",
  "rgb-mixer",
  "image-magnifier",
  "mood-slider",
  "month-picker",
  "spring-checkbox",
  "ring-timer",
  "pull-cord-switch",
  "verification-code-input",
  "holographic-card",
  "trend-inspector",
  "character-counter",
  "expandable-status-pill",
  "image-comparison",
  "radial-menu",
  "expandable-card",
  "directional-reveal",
  "expanding-search",
];
const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
assert.ok(executablePath, "Set CHROME_PATH");
const browser = await puppeteer.launch({ headless: true, executablePath });
const errors = [];
const mobile = { width: 390, height: 844, hasTouch: true, isMobile: true };
const desktop = { width: 1366, height: 900 };
const page = await browser.newPage();
const checkPage = (p) => {
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(12000);
};
checkPage(page);
const center = async (selector) => {
  const node = await page.waitForSelector(selector);
  await node.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  return node.boundingBox();
};
const key = async (s, k) => {
  await page.focus(s);
  await page.keyboard.press(k);
};
const attr = (s, k) => page.$eval(s, (el, k) => el.getAttribute(k), k);
const txt = (s) => page.$eval(s, (el) => el.textContent.trim());
const click = (s) => page.$eval(s, (el) => el.click());
const range = "section:has([data-preset]) input[type=range]";
const selected = "[data-preset=default][aria-pressed=true]";

async function exercise(slug, root, card) {
  const button = root + " button",
    field = root + " input",
    slider = root + " [role=slider]",
    output = root + " output";
  const press = async (selector = button, k = "Enter") =>
    card ? page.tap(selector) : key(selector, k);
  const value = () => attr(slider, "aria-valuenow");
  const tapAt = async (s, fx, fy) => {
    const b = await center(s);
    await page.touchscreen.tap(b.x + b.width * fx, b.y + b.height * fy);
  };
  const active = (s) => page.$eval(s, (e) => document.activeElement === e);
  switch (slug) {
    case "cart-updates":
      await press();
      assert.match(await txt(output), /0$/);
      assert.ok(await active(button + " + button"));
      await press(button + " + button");
      assert.match(await txt(output), /12$/);
      if (!card) {
        for (let i = 1; i < 9; i++) await page.keyboard.press("Enter");
        assert.match(await txt(output), /108$/);
        assert.ok(await active(button));
        await page.keyboard.press("Enter");
        assert.match(await txt(output), /96$/);
      }
      break;
    case "color-fan":
      if (card) await tapAt(button, 0.2, 0.28);
      else await press(button, "Space");
      assert.equal(await attr(button, "aria-pressed"), "true");
      assert.equal(await txt(output), "#E65453");
      if (!card) {
        await page.keyboard.press("End");
        await page.keyboard.press("Space");
        assert.equal(await txt(output), "#9255DC");
        assert.equal(await page.$$eval(root + " [aria-pressed=true]", els => els.length), 1);
        const pin = root + " [aria-expanded]";
        await press(pin, "Space");
        assert.equal(await attr(pin, "aria-expanded"), "false");
        await press(pin, "Space");
        assert.equal(await attr(pin, "aria-expanded"), "true");
        await press(root + " button:last-child", "Enter");
        await page.waitForFunction(() => window.lastCopy === "#9255DC");
      }
      break;
    case "hue-wheel":
      if (card) {
        await tapAt(slider, 0.94, 0.5);
        const angle = +(await value());
        assert.ok(Math.abs(angle - 90) < 5, String(angle));
      } else {
        await key(slider, "End");
        await key(slider, "ArrowRight");
        assert.equal(await value(), "0");
        await key(slider, "ArrowLeft");
        assert.equal(await value(), "359");
        const b = await center(slider);
        await page.mouse.move(b.x + b.width - 8, b.y + b.height / 2);
        await page.mouse.down();
        const previous = await value();
        assert.ok(Math.abs(Number(previous) - 90) <= 1);
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
        assert.equal(await value(), previous);
        await page.keyboard.press("Escape");
        await page.mouse.up();
        assert.equal(await value(), "359");
        await press(root + " button[aria-label$='°']:last-child", "Space");
        assert.equal(await value(), "29");
        await press(button, "Enter");
        assert.equal(await page.evaluate(() => window.lastCopy), await txt(output));
      }
      break;
    case "rgb-mixer":
      if (card) {
        await tapAt(field, 0.75, 0.5);
        assert.notEqual(await txt(output), "#6496C8");
      } else {
        await key(field, "ArrowRight");
        assert.equal(await txt(output), "#6996C8");
        await press(button, "Enter");
        assert.equal(await page.evaluate(() => window.lastCopy), "#6996C8");
        for (const input of await page.$$(field)) {
          await input.focus();
          await page.keyboard.press("End");
          await page.keyboard.press("ArrowRight");
        }
        assert.equal(await txt(output), "#FFFFFF");
        for (const input of await page.$$(field)) {
          await input.focus();
          await page.keyboard.press("Home");
          await page.keyboard.press("ArrowLeft");
        }
        assert.equal(await txt(output), "#000000");
      }
      break;
    case "image-magnifier": {
      const hex = await txt(output);
      if (card) await tapAt(button, 0.7, 0.5);
      else await key(button, "ArrowRight");
      assert.notEqual(await txt(output), hex);
      const pixel = await page.$eval(root, (demo) => {
        const [x, y] = demo.querySelector("button").ariaLabel.match(/\d+/g).map(Number);
        const rgba = demo.querySelector("canvas").getContext("2d").getImageData(x * 5, y * 3, 1, 1).data;
        return "#" + [...rgba].slice(0, 3).map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase();
      });
      assert.equal(await txt(output), pixel);
      if (!card) {
        const b = await center(button);
        const old = await txt(output);
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
        await page.mouse.down();
        await page.mouse.move(b.x - 10, b.y - 10);
        await page.keyboard.press("Escape");
        await page.mouse.up();
        assert.equal(await txt(output), old);
        for (const [x, y, expected] of [
          [-10, -10, "#FFB440"], [b.width + 10, -10, "#5040FF"],
          [-10, b.height + 10, "#000000"], [b.width + 10, b.height + 10, "#000000"],
        ]) {
          await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
          await page.mouse.down();
          await page.mouse.move(b.x + x, b.y + y);
          await page.mouse.up();
          assert.equal(await txt(output), expected);
          assert.ok(await page.$eval(root + " [data-lens]", (lens) => {
            const r = lens.getBoundingClientRect();
            const frame = lens.parentElement.getBoundingClientRect();
            return r.left >= frame.left - 0.1 && r.top >= frame.top - 0.1 &&
              r.right <= frame.right + 0.1 && r.bottom <= frame.bottom + 0.1 &&
              getComputedStyle(lens.previousElementSibling).backgroundImage !== "none";
          }));
        }
      }
      break;
    }
    case "mood-slider":
      if (card) await tapAt(field, 0.96, 0.5);
      else await key(field, "End");
      assert.match(await txt(output), /5 \/ 5/);
      if (!card) {
        for (const k of ["Home", "End", "Home"]) await page.keyboard.press(k);
        assert.equal(await txt(output), "1 / 5");
        await page.waitForFunction((s) => {
          const path = document.querySelector(s + " path:last-child");
          return Math.abs(path.getPointAtLength(path.getTotalLength() / 2).y - 43) < 0.05;
        }, {}, root);
        assert.equal(await attr(field, "aria-valuetext"), "1 out of 5");
      }
      break;
    case "month-picker": {
      await press(button + ":last-child");
      assert.ok(await page.$(root + ' [aria-label="2024-03-01"]'));
      await press();
      const leap = root + ' [aria-label="2024-02-29"]';
      assert.equal(await attr(leap, "aria-pressed"), "true");
      assert.equal(await page.$$eval(root + " [aria-pressed][tabindex='0']", els => els.length), 1);
      if (!card) {
        await key(leap, "ArrowRight");
        assert.ok(await active(root + ' [aria-label="2024-03-01"]'));
        await page.keyboard.press("ArrowLeft");
        assert.ok(await active(leap));
        assert.equal(await attr(leap, "aria-pressed"), "true");
        await page.keyboard.press("ArrowUp");
        await page.keyboard.press("Enter");
        assert.equal(await attr(root + ' [aria-label="2024-02-22"]', "aria-pressed"), "true");
        for (let i = 0; i < 12; i++) await page.keyboard.press("PageDown");
        assert.ok(await active(root + ' [aria-label="2025-02-22"]'));
        assert.equal(await page.$$eval(root + " [aria-pressed]", els => els.length), 28);
      }
      break;
    }
    case "spring-checkbox":
      await press(button + ":nth-of-type(2)", "Space");
      assert.equal(await txt(output), "1 / 3");
      if (!card) {
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        assert.equal(await txt(output), "0 / 3");
        for (const k of ["Space", "Space", "Space"]) await page.keyboard.press(k);
        await press(button, "Space");
        await press(button, "Space");
        assert.equal(await txt(output), "1 / 3");
        assert.deepEqual(await page.$$eval(root + " [role=checkbox]", els =>
          els.map(el => el.getAttribute("aria-checked"))), ["false", "true", "false"]);
      }
      break;
    case "ring-timer":
      if (card) {
        await tapAt(slider, 0.94, 0.5);
        assert.equal(await value(), "900");
      } else {
        const dial = await center(slider);
        const x = dial.x + dial.width / 2, y = dial.y + dial.height / 2;
        await page.mouse.click(x, y);
        assert.equal(await value(), "1500");
        await page.mouse.move(x + 80, y);
        await page.mouse.down();
        await page.mouse.move(x, y);
        assert.equal(await value(), "900");
        await page.keyboard.press("Escape");
        await page.mouse.up();
        assert.equal(await value(), "1500");
        await key(slider, "ArrowLeft");
        assert.equal(await value(), "1200");
        await press();
        await page.waitForSelector(slider + '[aria-valuenow="1199"]');
        await press();
        await wait(1050);
        assert.equal(await value(), "1199");
      }
      break;
    case "pull-cord-switch": {
      assert.ok((await center(root + " svg")).width > 0, "Cord must have a visible drawing area");
      const b = await center(button);
      const x = b.x + b.width / 2,
        y = b.y + b.height - 10;
      if (card) {
        await page.touchscreen.touchStart(x, y);
        // An instantaneous 48px jump can suppress the next tap in Chromium.
        for (let dy = 8; dy <= 48; dy += 8) {
          await wait(32);
          await page.touchscreen.touchMove(x, y + dy);
        }
        await wait(110);
        await page.touchscreen.touchEnd();
      } else {
        for (const dy of [35, 36, 40]) {
          await page.mouse.move(x, y);
          await page.mouse.down();
          await page.mouse.move(x, y + dy);
          if (dy === 40) await page.keyboard.press("Escape");
          await page.mouse.up();
          assert.equal(await attr(button, "aria-checked"), String(dy !== 35));
          await wait(270);
        }
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, y + 60);
        await page.mouse.move(x, y + 12);
        await page.mouse.up();
        assert.equal(await attr(button, "aria-checked"), "true");
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        assert.equal(await attr(button, "aria-checked"), "false");
        await press();
      }
      assert.equal(await attr(button, "aria-checked"), "true");
      break;
    }
    case "verification-code-input":
      if (card) await page.tap(field);
      else await page.focus(field);
      await page.keyboard.sendCharacter("12a34567");
      assert.equal(await page.$eval(field, (e) => e.value), "123456");
      await page.keyboard.press("Backspace");
      assert.equal(await page.$eval(field, (e) => e.value), "12345");
      break;
    case "holographic-card": {
      const layer = button + " div:nth-child(2)";
      const x = await attr(layer, "style");
      if (card) await page.tap(button);
      else await key(button, "ArrowRight");
      assert.notEqual(await attr(layer, "style"), x);
      break;
    }
    case "trend-inspector":
      if (card) {
        await tapAt(slider, 0.95, 0.5);
        assert.equal(await value(), "7");
      } else {
        await key(slider, "ArrowRight");
        assert.match(await txt(output), /52$/);
      }
      break;
    case "character-counter": {
      const area = root + " textarea";
      if (card) await page.tap(area);
      else await page.focus(area);
      await page.keyboard.sendCharacter("👩‍💻AB");
      assert.match(await txt(output), /^3 /);
      await page.keyboard.sendCharacter("x".repeat(58));
      assert.equal(await attr(area, "aria-invalid"), "true");
      await page.keyboard.press("Backspace");
      assert.equal(await attr(area, "aria-invalid"), "false");
      break;
    }
    case "expandable-status-pill":
      await press();
      await wait(300);
      await press(root + " p + button");
      assert.equal(await txt(output), "2");
      await page.keyboard.press("Escape");
      assert.equal(await attr(button, "aria-expanded"), "false");
      break;
    case "image-comparison":
      if (card) {
        await tapAt(slider, 0.75, 0.5);
        assert.ok(Math.abs(+(await value()) - 75) <= 1);
      } else {
        const b = await center(slider);
        await page.mouse.move(b.x + b.width / 2, b.y + 40);
        await page.mouse.down();
        await page.mouse.move(b.x + b.width * 0.75, b.y + 40);
        assert.ok(Math.abs(+(await value()) - 75) <= 1);
        await page.keyboard.press("Escape");
        await page.mouse.up();
        assert.equal(await value(), "50");
        await key(slider, "End");
        assert.equal(await value(), "100");
      }
      break;
    case "radial-menu":
      await press();
      await wait(400);
      await press(button + ":nth-child(3)");
      assert.equal(await attr(button, "aria-expanded"), "false");
      assert.match(await txt(button), /图片|Image/);
      assert.ok(await active(button));
      break;
    case "expandable-card":
      await press();
      assert.equal(await attr(button, "aria-expanded"), "true");
      await page.keyboard.press("Escape");
      assert.equal(await attr(button, "aria-expanded"), "false");
      break;
    case "directional-reveal":
      if (card) await page.tap(button);
      else {
        const b = await center(button);
        await page.mouse.move(b.x - 20, b.y + 70);
        await page.mouse.move(b.x + 3, b.y + 70);
      }
      assert.equal(await attr(button, "aria-expanded"), "true");
      if (card) await page.tap(button);
      else {
        const b = await center(button);
        await page.mouse.move(b.x + 100, b.y + 40);
        await page.mouse.move(b.x + 100, b.y - 5);
      }
      assert.equal(await attr(button, "aria-expanded"), "false");
      break;
    case "expanding-search":
      await press();
      await wait(260);
      assert.ok(await active(field));
      await page.keyboard.type("ab");
      await page.keyboard.press("Escape");
      assert.ok(await active(button));
      assert.equal(await attr(button, "aria-expanded"), "false");
      break;
    default:
      throw Error(slug);
  }
}
try {
  console.log(await browser.version());
  const catalog = await (await fetch(base + "/catalog.json")).json();
  // Keep the automated copies inside the test page.
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (value) => {
          window.lastCopy = value;
        },
      },
    });
  });
  await page.goto(base + "/effects", { waitUntil: "domcontentloaded" });
  await page.goto(base + "/effects?q=夏夏第三批", { waitUntil: "domcontentloaded" });
  for (const slug of slugs) {
    await center(`[data-effect-card=${slug}]`);
    await page.waitForSelector(`[data-demo=${slug}]`);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  assert.deepEqual(
    await page.$$eval("[data-effect-card]", (els) => els.map((el) => el.dataset.effectCard)),
    slugs,
  );
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 561, 821, 1201, 1440]) {
    await page.setViewport({ width, height: 900 });
    await wait(300);
    const clipped = await page.$$eval("[data-stage]", (stages) =>
      stages.flatMap((stage) => {
        const frame = stage.getBoundingClientRect();
        const controls = stage.querySelectorAll(
          "button:not([hidden]), [role=slider], textarea, input, [data-demo] > div",
        );
        return [...controls].some((control) => {
          if (control.closest("[inert]")) return false;
          const box = control.getBoundingClientRect();
          return box.width > 0 && (
            box.top < frame.top - 1 || box.bottom > frame.bottom + 1 ||
            box.left < frame.left - 1 || box.right > frame.right + 1
          );
        }) ? [stage.dataset.stage] : [];
      }),
    );
    assert.deepEqual(clipped, [], "Controls clipped at " + width + "px");
  }
  for (const slug of slugs) {
    const root = "[data-demo=" + slug + "]";
    const params = catalog.effects.find((e) => e.slug === slug).params;
    try {
      await page.setViewport(mobile);
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.evaluate(() => {
        localStorage.setItem("fc-locale", "zh");
        localStorage.setItem("fc-theme", "light");
      });
      await page.goto(base + "/effects?q=" + slug, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("html[lang^=zh] [data-stage-theme=light] " + root);
      await center(root);
      await wait(180);
      await exercise(slug, root, true);
      assert.equal(new URL(page.url()).pathname, "/effects");
      console.log("CARD", slug);
      const link = "[data-effect-link=" + slug + "]";
      await center(link);
      await page.waitForFunction((selector) => {
        const link = document.querySelector(selector);
        const r = link.getBoundingClientRect();
        return link.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }, {}, link);
      await page.tap(link);
      await page.waitForFunction((path) => location.pathname === path, {}, "/effects/" + slug);
      await page.waitForSelector("main [data-effect-preview] .demoStage " + root);
      assert.equal(new URL(page.url()).pathname, "/effects/" + slug);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await click("[data-effect-preview] [role=group] button:first-child");
      await page.waitForSelector("[data-stage-theme=dark] " + root);
      assert.equal(await attr("html", "data-theme"), "light");
      await page.setViewport(desktop);
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
      await page.evaluate(() => {
        localStorage.setItem("fc-locale", "en");
        localStorage.setItem("fc-theme", "dark");
      });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForSelector("html[lang^=en] [data-stage-theme=dark] " + root);
      await page.waitForSelector(selected);
      await center(root);
      await wait(150);
      await exercise(slug, root, false);
      const isFan = slug === "color-fan";
      const duration = isFan ? 320 : 460;
      await click(isFan ? "[data-preset=cards]" : "[data-preset=relaxed]");
      await key(range, "End");
      await page.waitForFunction(
        (k, v, ms) => location.search.includes(k + "=" + v) && location.search.includes("duration=" + ms),
        {},
        params[0].key,
        params[0].max,
        duration,
      );
      await click("[data-share-status]");
      await page.waitForSelector("[data-share-status=shared]");
      const url = await page.evaluate(() => window.lastCopy);
      assert.equal(new URL(url).origin, base);
      assert.deepEqual(Object.fromEntries(new URL(url).searchParams), {
        [params[0].key]: String(params[0].max),
        duration: String(duration),
        ...(isFan ? { cards: "1" } : {}),
        stack: "react",
        lang: "en",
        variant: "full",
      });
      await click("#effect-output [role=tab]:last-child");
      await click("#effect-output [data-copy-status]");
      await page.waitForSelector("#effect-output [data-copy-status=copied]");
      assert.ok((await page.evaluate(() => window.lastCopy)).includes("/source/"));
      const other = await browser.newPage();
      try {
        checkPage(other);
        await other.setViewport(mobile);
        await other.goto(url, { waitUntil: "domcontentloaded" });
        await other.waitForFunction(
          (s, v, ms) => {
            const inputs = document.querySelectorAll(s);
            return inputs[0]?.valueAsNumber === v && inputs[1]?.valueAsNumber === ms;
          },
          {},
          range,
          params[0].max,
          duration,
        );
        assert.deepEqual(await other.$$eval(range, (els) => els.map((el) => el.valueAsNumber)), [
          params[0].max,
          duration,
        ]);
        await other.$eval("section:has([data-preset]) h2 + button", (el) => el.click());
        await other.waitForSelector(selected);
        assert.deepEqual(
          await other.$$eval(range, (els) => els.map((el) => el.valueAsNumber)),
          params.filter((p) => p.kind === "number").map((p) => p.default),
        );
      } finally {
        await other.close();
        await page.bringToFront();
      }
      console.log("PASS", slug);
    } catch (e) {
      console.error(
        "FAIL",
        slug,
        page.url(),
        e.message,
        e.stack.split("\n").find((l) => l.includes("verify-xiaxia")),
      );
      errors.push(slug);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
