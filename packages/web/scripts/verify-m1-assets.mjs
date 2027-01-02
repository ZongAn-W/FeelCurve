import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

// Real-browser acceptance for M1. Run only against a disposable local database.
const base = (process.env.VERIFY_BASE ?? "http://127.0.0.1:3422").replace(/\/+$/, "");
const apiBase = (process.env.VERIFY_API ?? "http://127.0.0.1:3421").replace(/\/+$/, "");
const local = (value) => ["localhost", "127.0.0.1"].includes(new URL(value).hostname);
assert.ok(local(base) && local(apiBase), "VERIFY_BASE and VERIFY_API must be loopback URLs");
const emailA = process.env.VERIFY_EMAIL;
const passwordA = process.env.VERIFY_PASSWORD;
const emailB = process.env.VERIFY_OTHER_EMAIL;
const passwordB = process.env.VERIFY_OTHER_PASSWORD;
assert.ok(emailA && passwordA && emailB && passwordB, "test account env vars are required");
const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find((file) => file && existsSync(file));
const out = process.env.VERIFY_OUT;
if (out) mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  headless: true,
  executablePath,
  args: ["--no-sandbox"],
});
const errors = [];
const run = Date.now().toString(36);
const paramsA = {
  radius: 140,
  pull: 8,
  stiffness: 260,
  damping: 20,
  scale: 1.03,
  glow: false,
};
const presetTitle = `后台 · 轻吸附 ${run}`;
const collectionTitle = `结账页 ${run}`;

function watch(page, label) {
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errors.push(`${label} pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      if (!/favicon|Failed to load resource/i.test(text)) {
        errors.push(`${label} console: ${text}`);
      }
    }
  });
}

async function shot(page, name) {
  if (out) await page.screenshot({ path: `${out}/${name}.png` });
}

async function fill(page, selector, value) {
  const element = await page.waitForSelector(selector, { visible: true });
  await element.click();
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyA");
  await page.keyboard.up("Control");
  await page.keyboard.press("Backspace");
  await element.type(value, { delay: 4 });
}

async function clickButtonText(root, text, { exact = true } = {}) {
  const buttons = await root.$$("button, a");
  for (const button of buttons) {
    if (!(await button.isVisible())) continue;
    const label = await button.evaluate((element) =>
      (element.textContent ?? "").replace(/\s+/g, " ").trim(),
    );
    if (exact ? label === text : label.includes(text)) {
      await button.click();
      return;
    }
  }
  throw new Error(`Button not found: ${text}`);
}

async function waitText(page, text, timeout = 15000) {
  await page.waitForFunction(
    (expected) => document.body.innerText.includes(expected),
    { timeout },
    text,
  );
}

async function waitNoDialog(page) {
  await page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
}

async function setRange(page, label, value) {
  await page.evaluate(
    (name, next) => {
      const input = document.querySelector(`input[type="range"][aria-label="${name}"]`);
      if (!input) throw new Error(`Missing range ${name}`);
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set;
      setter.call(input, String(next));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    },
    label,
    value,
  );
  await delay(80);
}

async function rangeValues(page) {
  return page.$$eval('input[type="range"]', (inputs) =>
    Object.fromEntries(
      inputs.map((input) => [input.getAttribute("aria-label"), input.value]),
    ),
  );
}

async function sessionCookie(page) {
  const cookies = await page.cookies();
  const cookie = cookies.find((item) => item.name === "fc_session");
  assert.ok(cookie, "fc_session cookie is required");
  return `fc_session=${cookie.value}`;
}

async function api(path, { method = "GET", body, cookie, key } = {}) {
  const response = await fetch(apiBase + path, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(cookie ? { cookie } : {}),
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, data, response };
}

async function login(page, email, password) {
  await page.waitForSelector("#auth-email", { visible: true });
  await fill(page, "#auth-email", email);
  await fill(page, "#auth-password", password);
  await Promise.all([
    page.waitForFunction(() => window.location.pathname !== "/login"),
    page.click("form button[type=submit]"),
  ]);
}

async function setTheme(page, theme) {
  await delay(250);
  const current = await page.evaluate(() => document.documentElement.dataset.theme);
  if (current !== theme) {
    await page.click('header button[aria-label*="主题"], header button[aria-label*="theme"]');
    await page.waitForFunction(
      (value) => document.documentElement.dataset.theme === value,
      {},
      theme,
    );
    await delay(450);
  }
}

function noOverflow(page, label) {
  return page.evaluate((name) => {
    const width = document.documentElement.scrollWidth;
    if (width > window.innerWidth + 1) {
      throw new Error(`${name} overflows: ${width} > ${window.innerWidth}`);
    }
    return { width, innerWidth: window.innerWidth };
  }, label);
}

try {
  await browser.defaultBrowserContext().overridePermissions(base, [
    "clipboard-read",
    "clipboard-write",
  ]);

  // Device A, first browser context.
  const contextA = await browser.createBrowserContext();
  if (contextA.overridePermissions) {
    await contextA.overridePermissions(base, [
      "clipboard-read",
      "clipboard-write",
    ]);
  }
  const pageA = await contextA.newPage();
  watch(pageA, "A");
  await pageA.setViewport({ width: 1440, height: 1000 });
  await pageA.goto(base + "/effects/magnetic-button", { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector('[data-asset-action="save-preset"]');
  await pageA.waitForFunction(
    () => document.querySelector("[data-reaction]")?.disabled !== true,
  );
  // Existing guest flows stay available: copy the prompt and parameter link.
  await pageA.click('#prompt-output button[data-copy-status]:not([disabled])');
  await pageA.waitForSelector('#prompt-output [data-copy-status="copied"]');
  const guestPrompt = await pageA.evaluate(() => navigator.clipboard.readText());
  assert.ok(guestPrompt.includes("实现磁吸按钮"));
  assert.ok(guestPrompt.includes("140px"));
  await clickButtonText(pageA, "复制参数链接");
  await waitText(pageA, "参数链接已复制");
  const guestLink = await pageA.evaluate(() => navigator.clipboard.readText());
  assert.ok(guestLink.startsWith(`${base}/effects/magnetic-button?`));
  assert.equal(new URL(guestLink).searchParams.get("radius"), "140");
  await setRange(pageA, "磁场半径", 140);
  await setRange(pageA, "吸附距离", 8);
  await setRange(pageA, "弹簧刚度", 260);
  await setRange(pageA, "阻尼", 20);
  await setRange(pageA, "悬停缩放", 1.03);
  const select = await pageA.waitForSelector('select[aria-label="目标技术栈"]');
  await select.select("vue");
  await clickButtonText(pageA, "精简版");
  await clickButtonText(pageA, "指针光晕");
  await clickButtonText(pageA, "中");
  await pageA.waitForFunction(() => {
    const query = new URLSearchParams(location.search);
    return (
      query.get("radius") === "140" &&
      query.get("pull") === "8" &&
      query.get("stiffness") === "260" &&
      query.get("damping") === "20" &&
      query.get("scale") === "1.03" &&
      query.get("glow") === "0" &&
      query.get("stack") === "vue" &&
      query.get("variant") === "compact" &&
      query.get("lang") === "zh"
    );
  });
  await shot(pageA, "01-workbench-guest-tuned");

  // Guest saves: login restores the snapshot, then waits for user confirmation.
  await pageA.click('[data-asset-action="save-preset"]');
  await pageA.waitForFunction(() => window.location.pathname === "/login");
  const nextPath = new URL(pageA.url()).searchParams.get("next");
  assert.ok(nextPath?.startsWith("/effects/magnetic-button?"));
  const githubHref = await pageA.$$eval("a", (links) =>
    links.map((link) => link.getAttribute("href")).find((href) => href?.includes("/api/auth/github?next=")),
  );
  assert.ok(githubHref, "GitHub login link must carry explicit next");
  assert.equal(new URL(githubHref).searchParams.get("next"), nextPath);
  const registerHref = await pageA.$$eval("a", (links) => {
    const link = links.find((item) => item.textContent?.includes("去注册"));
    return link?.getAttribute("href");
  });
  assert.ok(registerHref?.startsWith("/register?next="));
  await pageA.goto(base + registerHref, { waitUntil: "domcontentloaded" });
  await pageA.waitForFunction(() => window.location.pathname === "/register");
  assert.equal(new URL(pageA.url()).searchParams.get("next"), nextPath);
  const switchBack = await pageA.$$eval("a", (links) => {
    const link = links.find((item) => item.textContent?.includes("去登录"));
    return link?.getAttribute("href");
  });
  assert.ok(switchBack?.startsWith("/login?next="));
  assert.equal(new URL(switchBack, base).searchParams.get("next"), nextPath);

  await pageA.goto(base + nextPath, { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector('[data-asset-action="save-preset"]');
  await clickButtonText(pageA, "保存预设");
  await pageA.waitForFunction(() => window.location.pathname === "/login");
  await login(pageA, emailA, passwordA);
  await pageA.waitForFunction(() => window.location.pathname === "/effects/magnetic-button");
  const saveDialog = await pageA.waitForSelector('[role="dialog"]', { visible: true });
  await pageA.waitForSelector("#asset-save-title");
  assert.equal(
    await pageA.$eval("#asset-save-title", (input) => input.value),
    "磁吸按钮",
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(await rangeValues(pageA)).map(([key, value]) => [key, Number(value)]),
    ),
    {
      磁场半径: 140,
      吸附距离: 8,
      弹簧刚度: 260,
      阻尼: 20,
      悬停缩放: 1.03,
    },
  );
  assert.equal(await pageA.$eval('select[aria-label="目标技术栈"]', (el) => el.value), "vue");
  assert.equal(
    await pageA.$$eval("button", (buttons) => {
      const button = buttons.find((item) => item.textContent?.trim() === "精简版");
      return button?.getAttribute("aria-pressed");
    }),
    "true",
  );
  assert.equal(
    await pageA.$$eval("button", (buttons) => {
      const button = buttons.find((item) => item.textContent?.trim() === "中" && item.getAttribute("aria-pressed"));
      return button?.getAttribute("aria-pressed");
    }),
    "true",
  );
  assert.equal(
    await pageA.$$eval("button", (buttons) => {
      const button = buttons.find((item) => item.textContent?.trim() === "指针光晕");
      return button?.getAttribute("aria-pressed");
    }),
    "false",
  );
  await shot(pageA, "02-save-dialog-restored");
  await fill(pageA, "#asset-save-title", presetTitle);
  await fill(pageA, "#asset-save-description", "后台按钮的轻量吸附");
  await fill(pageA, "#asset-save-tags", "后台, 按钮");
  const cookieA = await sessionCookie(pageA);
  const beforeSave = await api("/api/me/works?kind=preset", { cookie: cookieA });
  assert.equal(beforeSave.status, 200);
  assert.equal(beforeSave.data.items.some((item) => item.title === presetTitle), false);
  await pageA.waitForSelector('button[form="asset-save-form"]:not([disabled])');
  await clickButtonText(saveDialog, "保存");
  await waitNoDialog(pageA);
  await waitText(pageA, "已保存到个人空间。");

  const presetList = await api("/api/me/works?kind=preset", { cookie: cookieA });
  const presetSummary = presetList.data.items.find((item) => item.title === presetTitle);
  assert.ok(presetSummary, "saved preset must be listed");
  const presetId = presetSummary.id;
  const presetDetail = await api(`/api/me/presets/${presetId}`, { cookie: cookieA });
  assert.equal(presetDetail.status, 200);
  assert.deepEqual(presetDetail.data.currentVersion.setting.params, paramsA);
  assert.equal(presetDetail.data.currentVersion.setting.stack, "vue");
  assert.equal(presetDetail.data.currentVersion.setting.variant, "compact");
  assert.equal(presetDetail.data.currentVersion.setting.promptLang, "zh");
  assert.equal(presetDetail.data.currentVersion.number, 1);

  // Device A, second independent login context: exact restore, UI language switch, copy.
  const contextA2 = await browser.createBrowserContext();
  if (contextA2.overridePermissions) {
    await contextA2.overridePermissions(base, ["clipboard-read", "clipboard-write"]);
  }
  const pageA2 = await contextA2.newPage();
  watch(pageA2, "A2");
  await pageA2.setViewport({ width: 1440, height: 1000 });
  await pageA2.goto(base + "/login", { waitUntil: "domcontentloaded" });
  await login(pageA2, emailA, passwordA);
  await pageA2.waitForFunction(() => window.location.pathname === "/");
  await pageA2.goto(base + `/me/presets/${presetId}`, { waitUntil: "domcontentloaded" });
  await pageA2.waitForSelector(`[data-private-preset="${presetId}"]`);
  await pageA2.waitForSelector("#prompt-output");
  assert.equal(new URL(pageA2.url()).search, "", "private workbench must not write params to URL");
  const restored = await rangeValues(pageA2);
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(restored).map(([key, value]) => [key, Number(value)]),
    ),
    {
      磁场半径: 140,
      吸附距离: 8,
      弹簧刚度: 260,
      阻尼: 20,
      悬停缩放: 1.03,
    },
  );
  await pageA2.click('button[aria-label="Switch to English"]');
  await pageA2.waitForFunction(() => document.documentElement.lang === "en");
  await waitText(pageA2, "Magnetic Button");
  assert.equal(
    await pageA2.$eval('select[aria-label="Target stack"]', (el) => el.value),
    "vue",
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(await rangeValues(pageA2)).map(([key, value]) => [key, Number(value)]),
    ),
    {
      "Field radius": 140,
      "Pull distance": 8,
      Stiffness: 260,
      Damping: 20,
      "Hover scale": 1.03,
    },
  );
  assert.equal(
    await pageA2.$$eval("button", (buttons) => {
      const button = buttons.find((item) => item.textContent?.trim() === "中");
      return button?.getAttribute("aria-pressed");
    }),
    "true",
    "UI language switch must not alter saved prompt language",
  );
  await pageA2.click('#prompt-output button[data-copy-status]:not([disabled])');
  await pageA2.waitForSelector('#prompt-output [data-copy-status="copied"]');
  const copied = await pageA2.evaluate(() => navigator.clipboard.readText());
  for (const expected of ["Vue 3", "140px", "8px", "刚度 260", "阻尼 20", "1.03", "光晕：不要做"]) {
    assert.ok(copied.includes(expected), `copied prompt missing ${expected}`);
  }
  await shot(pageA2, "03-private-preset-en-desktop");

  // Version compare, save, and restore in the browser.
  await setRange(pageA2, "Field radius", 150);
  await pageA2.click('[data-asset-action="save-version"]');
  const versionSaveDialog = await pageA2.waitForSelector('[role="dialog"]', { visible: true });
  await pageA2.waitForSelector('button[form="asset-save-form"]:not([disabled])');
  await fill(pageA2, "#asset-save-title", `${presetTitle} v2`);
  await clickButtonText(versionSaveDialog, "Save");
  await waitNoDialog(pageA2);
  await waitText(pageA2, "New version saved.");
  const afterV2 = await api(`/api/me/presets/${presetId}`, { cookie: cookieA });
  assert.equal(afterV2.data.currentVersion.number, 2);
  assert.equal(afterV2.data.currentVersion.setting.params.radius, 150);
  await clickButtonText(pageA2, "Version history");
  const historyDialog = await pageA2.waitForSelector('[role="dialog"]', { visible: true });
  await waitText(pageA2, "Field radius");
  assert.match(await historyDialog.evaluate((el) => el.innerText), /140/);
  assert.match(await historyDialog.evaluate((el) => el.innerText), /150/);
  await shot(pageA2, "04-version-compare");
  await clickButtonText(historyDialog, "Restore this version");
  await waitNoDialog(pageA2);
  await waitText(pageA2, "Restored as a new version.");
  const afterRestore = await api(`/api/me/presets/${presetId}`, { cookie: cookieA });
  assert.equal(afterRestore.data.currentVersion.number, 3);
  assert.equal(afterRestore.data.currentVersion.setting.params.radius, 140);
  assert.equal(
    await pageA2.$eval('input[type=range][aria-label="Field radius"]', (el) => el.value),
    "140",
  );

  // Mobile layout and theme switching on the private workbench.
  await pageA2.setViewport({ width: 390, height: 844 });
  await noOverflow(pageA2, "private preset 390");
  const themeBefore = await pageA2.evaluate(() => document.documentElement.dataset.theme);
  const nextTheme = themeBefore === "dark" ? "light" : "dark";
  await pageA2.click('header button[aria-label^="Switch to"]');
  await pageA2.waitForFunction(
    (value) => document.documentElement.dataset.theme === value,
    {},
    nextTheme,
  );
  await delay(750);
  await shot(pageA2, "05-private-preset-mobile");
  await pageA2.setViewport({ width: 1440, height: 1000 });

  // Account B cannot read A's private objects in the real UI or API.
  const contextB = await browser.createBrowserContext();
  const pageB = await contextB.newPage();
  watch(pageB, "B");
  await pageB.goto(base + "/login", { waitUntil: "domcontentloaded" });
  await login(pageB, emailB, passwordB);
  await pageB.waitForFunction(() => window.location.pathname === "/");
  await pageB.goto(base + `/me/presets/${presetId}`, { waitUntil: "domcontentloaded" });
  await waitText(pageB, "找不到这份内容");
  const pageBText = await pageB.evaluate(() => document.body.innerText);
  assert.equal(pageBText.includes(presetTitle), false);
  assert.equal(pageBText.includes("140"), false);
  assert.equal(await pageB.evaluate(() => Boolean(document.querySelector('[data-private-preset]'))), false);
  const cookieB = await sessionCookie(pageB);
  const denied = await api(`/api/me/presets/${presetId}`, { cookie: cookieB });
  assert.equal(denied.status, 404);
  assert.equal(JSON.stringify(denied.data).includes(presetTitle), false);
  await contextB.close();

  // Personal space and new collection in A.
  await pageA.goto(base + "/me", { waitUntil: "domcontentloaded" });
  await waitText(pageA, "我的空间");
  assert.equal(
    await pageA.evaluate(() => Boolean(document.querySelector('script[src*="umami"]'))),
    false,
    "private space must not load third-party analytics",
  );
  await pageA.goto(base + "/me/collections/new", { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector("#collection-title");
  await fill(pageA, "#collection-title", collectionTitle);
  await fill(pageA, "#collection-description", "提交与纠错的一组交互");
  await fill(pageA, "#collection-tags", "项目, 结账");
  assert.equal(
    await pageA.$eval('button[form="collection-editor-form"]', (el) => el.disabled),
    false,
  );
  await pageA.click('button[form="collection-editor-form"]');
  await pageA.waitForFunction(() => /^\/me\/collections\/col_/.test(location.pathname));
  await pageA.waitForSelector("#collection-add-effect");
  const collectionId = new URL(pageA.url()).pathname.split("/").pop();
  await pageA.waitForSelector('#collection-add-effect option[value="magnetic-button"]');

  // Add effect defaults and a fixed preset version; reject a duplicate.
  const addButton = await pageA.waitForSelector("[data-collection-add]");
  await pageA.select("#collection-add-effect", "magnetic-button");
  await addButton.click();
  await pageA.waitForSelector("li[data-entry-key]");
  await pageA.select("#collection-add-effect", "spotlight-card");
  await addButton.click();
  await pageA.waitForFunction(() => document.querySelectorAll("li[data-entry-key]").length === 2);
  await clickButtonText(pageA, "添加预设");
  await pageA.waitForSelector("#collection-add-preset");
  const versionOneId = afterRestore.data.versions.find((version) => version.number === 1).id;
  await pageA.waitForFunction(
    (id) => Boolean(document.querySelector(`#collection-add-preset option[value="${id}"]`)),
    { timeout: 15000 },
    presetId,
  );
  await pageA.select("#collection-add-preset", presetId);
  await pageA.waitForSelector("#collection-add-version option");
  await pageA.select("#collection-add-version", versionOneId);
  await addButton.click();
  await pageA.waitForFunction(() => document.querySelectorAll("li[data-entry-key]").length === 3);
  await addButton.click();
  await pageA.waitForSelector('[role="alert"]');
  await waitText(pageA, "这个条目已在合集里。");
  assert.equal(
    await pageA.$$eval("li[data-entry-key]", (rows) => rows.length),
    3,
  );

  // Scene text, keyboard reorder, and pointer drag reorder.
  const rows = await pageA.$$("li[data-entry-key]");
  const firstScene = await rows[0].$('input[id^="scene-"]');
  await firstScene.type("提交按钮", { delay: 4 });
  const orderBeforeKeys = await pageA.$$eval("li[data-entry-key]", (items) =>
    items.map((item) => item.querySelector("strong")?.textContent?.trim()),
  );
  const thirdHandle = await rows[2].$("[data-drag-handle]");
  await thirdHandle.focus();
  await pageA.keyboard.press("ArrowUp");
  await delay(180);
  const orderAfterKeys = await pageA.$$eval("li[data-entry-key]", (items) =>
    items.map((item) => item.querySelector("strong")?.textContent?.trim()),
  );
  assert.deepEqual(orderAfterKeys, [orderBeforeKeys[0], orderBeforeKeys[2], orderBeforeKeys[1]]);
  const firstRowForDrag = await pageA.$("li[data-entry-key]");
  await firstRowForDrag.evaluate((element) => {
    window.scrollTo({
      top: element.getBoundingClientRect().top + window.scrollY - 90,
      behavior: "instant",
    });
  });
  await delay(120);
  const dragHandles = await pageA.$$("[data-drag-handle]");
  const dragHandleBox = await dragHandles[2].boundingBox();
  const firstRowBox = await firstRowForDrag.boundingBox();
  assert.ok(dragHandleBox && firstRowBox);
  await pageA.mouse.move(
    dragHandleBox.x + dragHandleBox.width / 2,
    dragHandleBox.y + dragHandleBox.height / 2,
  );
  await pageA.mouse.down();
  await pageA.mouse.move(
    firstRowBox.x + firstRowBox.width / 2,
    firstRowBox.y + firstRowBox.height * 0.25,
    { steps: 14 },
  );
  await pageA.mouse.up();
  await delay(220);
  const orderAfterDrag = await pageA.$$eval("li[data-entry-key]", (items) =>
    items.map((item) => item.querySelector("strong")?.textContent?.trim()),
  );
  assert.equal(orderAfterDrag[0], orderAfterKeys[2], "pointer drag must move the item to the top");
  await pageA.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await delay(80);
  await shot(pageA, "06-collection-editor-desktop");
  await pageA.click('button[form="collection-editor-form"]');
  await waitText(pageA, "合集已保存。");
  const savedCollection = await api(`/api/me/collections/${collectionId}`, { cookie: cookieA });
  assert.equal(savedCollection.status, 200);
  assert.equal(savedCollection.data.currentVersion.entries.length, 3);
  assert.deepEqual(
    savedCollection.data.currentVersion.entries.map((entry) => entry.position),
    [0, 1, 2],
  );
  assert.deepEqual(
    savedCollection.data.currentVersion.entries.map((entry) =>
      entry.target.kind === "effect" ? entry.target.slug : entry.title,
    ),
    ["spotlight-card", "magnetic-button", presetTitle],
  );
  const sceneEntry = savedCollection.data.currentVersion.entries.find(
    (entry) => entry.scene === "提交按钮",
  );
  assert.ok(sceneEntry);

  // Owner-only note is written through the real editor.
  const presetRow = await pageA.evaluateHandle((title) => {
    return [...document.querySelectorAll("li[data-entry-key]")].find((row) =>
      row.innerText.includes(title),
    );
  }, presetTitle);
  const noteField = await presetRow.asElement().$('textarea[id^="note-"]');
  await noteField.type("只给自己看的交付备注", { delay: 4 });
  const noteButton = await presetRow.asElement().$("[data-note-save]");
  await noteButton.click();
  await waitText(pageA, "备注已保存");
  const withNote = await api(`/api/me/collections/${collectionId}`, { cookie: cookieA });
  const noted = withNote.data.currentVersion.entries.find(
    (entry) => entry.entryKey === sceneEntry.entryKey || entry.settings.title === presetTitle,
  );
  assert.ok(withNote.data.currentVersion.entries.some((entry) => entry.note === "只给自己看的交付备注"));
  void noted;

  // A newer preset version shows an upgrade affordance and can be applied.
  const beforeUpgrade = await api(`/api/me/presets/${presetId}`, { cookie: cookieA });
  const versionFour = await api(`/api/me/presets/${presetId}/versions`, {
    method: "POST",
    cookie: cookieA,
    key: randomUUID(),
    body: {
      title: `${presetTitle} v4`,
      description: beforeUpgrade.data.description,
      tags: beforeUpgrade.data.tags,
      target: {
        kind: "catalog",
        slug: "magnetic-button",
        specRef: beforeUpgrade.data.currentVersion.setting.target.specRef,
      },
      params: paramsA,
      stack: "vue",
      variant: "compact",
      promptLang: "zh",
      expectedRevision: beforeUpgrade.data.revision,
    },
  });
  assert.equal(versionFour.status, 201, JSON.stringify(versionFour.data));
  await pageA.reload({ waitUntil: "domcontentloaded" });
  await pageA.waitForSelector("#collection-add-effect");
  await waitText(pageA, "有新版本");
  await clickButtonText(pageA, `改用最新版 v4`);
  await pageA.waitForFunction(() => !document.body.innerText.includes("改用最新版 v4"));
  await pageA.click('button[form="collection-editor-form"]');
  await waitText(pageA, "合集已保存。");
  const afterUpgrade = await api(`/api/me/collections/${collectionId}`, { cookie: cookieA });
  const upgraded = afterUpgrade.data.currentVersion.entries.find(
    (entry) => entry.target.presetId === presetId,
  );
  assert.equal(upgraded.target.presetVersionNumber, 4);

  // A remote edit makes the open browser conflict; local order stays and can
  // be saved as a new collection without overwriting the remote result.
  await fill(pageA, "#collection-title", `${collectionTitle} 本地`);
  const remoteBase = await api(`/api/me/collections/${collectionId}`, { cookie: cookieA });
  const remoteEntries = remoteBase.data.currentVersion.entries.map((entry) => ({
    entryKey: entry.entryKey,
    scene: entry.scene,
    target: !entry.available
      ? { kind: "placeholder" }
      : entry.target.kind === "effect"
        ? { kind: "effect", slug: entry.target.slug }
        : {
            kind: "preset",
            presetId: entry.target.presetId,
            versionId: entry.target.presetVersionId,
          },
  }));
  const remoteUpdate = await api(`/api/me/collections/${collectionId}/versions`, {
    method: "POST",
    cookie: cookieA,
    key: randomUUID(),
    body: {
      title: `${collectionTitle} 远端`,
      description: remoteBase.data.description,
      tags: remoteBase.data.tags,
      entries: remoteEntries,
      expectedRevision: remoteBase.data.revision,
    },
  });
  assert.equal(remoteUpdate.status, 201, JSON.stringify(remoteUpdate.data));
  const localOrderTitles = await pageA.$$eval("li[data-entry-key]", (items) =>
    items.map((item) => item.querySelector("strong")?.textContent?.trim()),
  );
  await pageA.click('button[form="collection-editor-form"]');
  const conflictDialog = await pageA.waitForSelector('[role="dialog"]', { visible: true });
  await waitText(pageA, "这份内容已在别处更新");
  assert.equal(
    await pageA.$eval("#collection-title", (input) => input.value),
    `${collectionTitle} 本地`,
  );
  assert.deepEqual(
    await pageA.$$eval("li[data-entry-key]", (items) =>
      items.map((item) => item.querySelector("strong")?.textContent?.trim()),
    ),
    localOrderTitles,
  );
  await shot(pageA, "07-collection-conflict");
  await clickButtonText(conflictDialog, "另存为新合集");
  await pageA.waitForFunction(
    (oldId) => location.pathname.startsWith("/me/collections/col_") && !location.pathname.endsWith(oldId),
    {},
    collectionId,
  );
  await pageA.waitForSelector("#collection-add-effect");
  const copyCollectionId = new URL(pageA.url()).pathname.split("/").pop();
  const savedCopy = await api(`/api/me/collections/${copyCollectionId}`, { cookie: cookieA });
  assert.equal(savedCopy.status, 200);
  assert.equal(savedCopy.data.title, `${collectionTitle} 本地 · 副本`);
  assert.equal(savedCopy.data.currentVersion.entries.length, 3);
  assert.deepEqual(
    savedCopy.data.currentVersion.entries.map((entry) =>
      entry.target.kind === "effect" ? entry.target.slug : entry.title,
    ),
    ["spotlight-card", "magnetic-button", `${presetTitle} v4`],
  );
  const stillRemote = await api(`/api/me/collections/${collectionId}`, { cookie: cookieA });
  assert.equal(stillRemote.data.title, `${collectionTitle} 远端`);
  await shot(pageA, "08-collection-copy-desktop");
  await pageA.setViewport({ width: 390, height: 844 });
  await noOverflow(pageA, "collection editor 390");
  await shot(pageA, "08b-collection-editor-mobile");
  await pageA.setViewport({ width: 1440, height: 1000 });

  // Batch-organize the two legacy favorites into a new collection.
  await pageA.goto(base + "/favorites", { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector('[data-effect-card="magnetic-button"]');
  await clickButtonText(pageA, "批量整理");
  await pageA.waitForSelector('input[type="checkbox"]');
  await clickButtonText(pageA, "全选当前");
  await waitText(pageA, "已选 2 项");
  await clickButtonText(pageA, "加入合集");
  const batchDialog = await pageA.waitForSelector('[role="dialog"]', { visible: true });
  await pageA.select("#batch-collection", "__new__");
  await pageA.waitForSelector("#batch-new-title");
  await fill(pageA, "#batch-new-title", `${collectionTitle} 收藏`);
  await clickButtonText(batchDialog, "新建合集并加入");
  await waitNoDialog(pageA);
  await waitText(pageA, "已加入 2 项。");
  const favoriteCollections = await api("/api/me/collections", { cookie: cookieA });
  const favoriteCollection = favoriteCollections.data.items.find(
    (item) => item.title === `${collectionTitle} 收藏`,
  );
  assert.ok(favoriteCollection);
  const favoriteCollectionDetail = await api(
    `/api/me/collections/${favoriteCollection.id}`,
    { cookie: cookieA },
  );
  assert.equal(favoriteCollectionDetail.data.currentVersion.entries.length, 2);
  assert.deepEqual(
    favoriteCollectionDetail.data.currentVersion.entries.map((entry) => entry.title).sort(),
    ["magnetic-button", "spotlight-card"],
  );
  const favoritesAfter = await api("/api/me/favorites", { cookie: cookieA });
  assert.deepEqual(favoritesAfter.data.slugs.sort(), ["magnetic-button", "spotlight-card"]);

  // Personal space, theme, locale, no overflow, screenshots.
  await pageA.goto(base + "/me", { waitUntil: "domcontentloaded" });
  await waitText(pageA, "我的空间");
  await waitText(pageA, `${presetTitle} v4`);
  assert.equal(
    await pageA.evaluate(() => Boolean(document.querySelector('script[src*="umami"]'))),
    false,
  );
  await setTheme(pageA, "light");
  await shot(pageA, "09-personal-space-light-desktop");
  await setTheme(pageA, "dark");
  await shot(pageA, "10-personal-space-dark-desktop");
  await pageA.setViewport({ width: 390, height: 844 });
  await noOverflow(pageA, "personal space 390");
  await pageA.click('button[aria-label="Switch to English"]');
  await pageA.waitForFunction(() => document.documentElement.lang === "en");
  await waitText(pageA, "My space");
  await shot(pageA, "11-personal-space-mobile-dark");
  await pageA.setViewport({ width: 1440, height: 1000 });
  await pageA.click('button[aria-label="切换到中文"]');
  await pageA.waitForFunction(() => document.documentElement.lang === "zh-CN");
  await setTheme(pageA, "light");

  // Delete preset from My space with impact confirmation.
  const presetRowLink = await pageA.waitForSelector(`a[href="/me/presets/${presetId}"]`);
  const presetSpaceRow = await presetRowLink.evaluateHandle((element) => element.closest("li"));
  const deletePresetButton = await presetSpaceRow.asElement().$("button");
  assert.match(await deletePresetButton.evaluate((el) => el.textContent), /删除/);
  await deletePresetButton.click();
  const deletePresetDialog = await pageA.waitForSelector('[role="dialog"]', { visible: true });
  await waitText(pageA, "删除预设");
  await waitText(pageA, `${collectionTitle} 远端`);
  const confirmPresetDelete = await deletePresetDialog.$('input[type="checkbox"]');
  await confirmPresetDelete.click();
  await clickButtonText(deletePresetDialog, "确认删除");
  await waitNoDialog(pageA);
  await waitText(pageA, "已删除。");
  const deletedPreset = await api(`/api/me/presets/${presetId}`, { cookie: cookieA });
  assert.equal(deletedPreset.status, 404);
  const collectionAfterDelete = await api(`/api/me/collections/${collectionId}`, { cookie: cookieA });
  const placeholder = collectionAfterDelete.data.currentVersion.entries.find(
    (entry) => entry.settings.title === `${presetTitle} v4`,
  );
  assert.ok(placeholder);
  assert.equal(placeholder.available, false);
  assert.equal(placeholder.unavailableReason, "PRESET_DELETED");
  assert.deepEqual(placeholder.settings.params, paramsA);

  // Delete one collection in the editor; other data and favorites remain.
  await pageA.goto(base + `/me/collections/${copyCollectionId}`, { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector("#collection-title");
  await clickButtonText(pageA, "删除合集");
  const deleteCollectionDialog = await pageA.waitForSelector('[role="dialog"]', { visible: true });
  const confirmCollectionDelete = await deleteCollectionDialog.$('input[type="checkbox"]');
  await confirmCollectionDelete.click();
  await clickButtonText(deleteCollectionDialog, "确认删除");
  await pageA.waitForFunction(() => window.location.pathname === "/me");
  await waitText(pageA, "我的空间");
  assert.equal(
    (await api(`/api/me/collections/${copyCollectionId}`, { cookie: cookieA })).status,
    404,
  );
  assert.equal(
    (await api(`/api/me/collections/${collectionId}`, { cookie: cookieA })).status,
    200,
  );
  assert.deepEqual(
    (await api("/api/me/favorites", { cookie: cookieA })).data.slugs.sort(),
    ["magnetic-button", "spotlight-card"],
  );

  // Reduced motion still keeps forms and navigation usable.
  await pageA.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await pageA.goto(base + "/effects/magnetic-button", { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector('[data-asset-action="save-preset"]');
  await noOverflow(pageA, "effect 390 reduced motion");
  await pageA.setViewport({ width: 360, height: 800 });
  await noOverflow(pageA, "effect 360 reduced motion");

  assert.deepEqual(errors, [], `browser errors:\n${errors.join("\n")}`);
  console.log(
    JSON.stringify(
      {
        ok: true,
        base,
        apiBase,
        presetId,
        collectionId,
        copyCollectionId,
        favoriteCollectionId: favoriteCollection.id,
        screenshots: out ?? null,
        verified: [
          "guest tune + save login return + pending confirmation",
          "email login restore exact six params / vue / compact / zh",
          "second device restore + UI English + copy prompt",
          "version save, compare, restore as new version",
          "collection create, effect defaults, fixed preset version, duplicate rejection",
          "keyboard and pointer reorder, scenes, private note",
          "update available and use latest version",
          "collection revision conflict, local order preserved, save as new collection",
          "favorites batch organize without removing favorites",
          "mobile 360/390 no overflow, light/dark, no Umami on /me",
          "account isolation 404 without private content",
          "delete preset impact placeholder, delete collection preserves data",
        ],
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
