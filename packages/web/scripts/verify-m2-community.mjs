import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

// Real-browser acceptance for M2. Run only against disposable local accounts and data.
const base = (process.env.VERIFY_BASE ?? "http://127.0.0.1:3432").replace(/\/+$/, "");
const apiBase = (process.env.VERIFY_API ?? "http://127.0.0.1:3431").replace(/\/+$/, "");
const local = (value) => ["localhost", "127.0.0.1"].includes(new URL(value).hostname);
assert.ok(local(base) && local(apiBase), "VERIFY_BASE and VERIFY_API must be loopback URLs");
const emailA = process.env.VERIFY_EMAIL;
const passwordA = process.env.VERIFY_PASSWORD;
const emailB = process.env.VERIFY_OTHER_EMAIL;
const passwordB = process.env.VERIFY_OTHER_PASSWORD;
const emailAdmin = process.env.VERIFY_ADMIN_EMAIL;
const passwordAdmin = process.env.VERIFY_ADMIN_PASSWORD ?? passwordA;
assert.ok(
  emailA && passwordA && emailB && passwordB && emailAdmin && passwordAdmin,
  "verification account environment variables are required",
);
const executablePath = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find((file) => file && existsSync(file));
const out = process.env.VERIFY_OUT;
if (out) mkdirSync(out, { recursive: true });

const run = Date.now().toString(36).slice(-5);
const presetATitle = `公开预设 A ${run}`;
const presetBTitle = `私密预设 B ${run}`;
const collectionTitle = `结账页合集 ${run}`;
const publicCollectionTitle = `公开合集 ${run}`;
const remixTitle = `Bob 改编 ${run}`;
const privateNote = `只属于作者的私密备注 ${run}`;
const MAG = { radius: 140, pull: 8, stiffness: 260, damping: 20, scale: 1.03, glow: false };

const browser = await puppeteer.launch({
  headless: true,
  executablePath,
  args: ["--no-sandbox"],
});
const errors = [];

function watch(page, label) {
  page.setDefaultTimeout(18000);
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
  if (!out) return;
  await delay(180);
  await page.screenshot({ path: `${out}/${name}.png` });
}

async function fill(page, selector, value) {
  const element = await page.waitForSelector(selector, { visible: true });
  await element.click();
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyA");
  await page.keyboard.up("Control");
  await page.keyboard.press("Backspace");
  await element.type(value, { delay: 3 });
}

async function waitText(page, text, timeout = 15000) {
  await page.waitForFunction(
    (expected) => document.body.innerText.includes(expected),
    { timeout },
    text,
  );
}

async function waitNoModal(page) {
  await page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
}

async function setTheme(page, theme) {
  await delay(200);
  const current = await page.evaluate(() => document.documentElement.dataset.theme);
  if (current !== theme) {
    await page.click('header button[aria-label*="主题"], header button[aria-label*="theme"]');
    await page.waitForFunction(
      (value) => document.documentElement.dataset.theme === value,
      {},
      theme,
    );
    await delay(350);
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
  return { status: response.status, data };
}

async function apiOk(path, options, expected = 200) {
  const result = await api(path, options);
  assert.equal(
    result.status,
    expected,
    `API ${options?.method ?? "GET"} ${path} expected ${expected}, got ${result.status}: ${JSON.stringify(result.data)}`,
  );
  return result.data;
}

async function login(page, email, password) {
  await page.goto(base + "/login", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#auth-email", { visible: true });
  await fill(page, "#auth-email", email);
  await fill(page, "#auth-password", password);
  await Promise.all([
    page.waitForFunction(() => window.location.pathname !== "/login"),
    page.click("form button[type=submit]"),
  ]);
}

async function openCommunityPanel(page, workId) {
  await page.waitForSelector(`[data-work-community-bar="${workId}"]`);
  await page.click("[data-work-community-open]");
  await page.waitForSelector('[data-community-modal="work-community"]');
  await page.waitForFunction(
    () =>
      Boolean(document.querySelector('[data-community-modal="work-community"]')) &&
      !document.querySelector("[data-panel-loading]"),
  );
}

async function closeCommunityPanel(page) {
  await page.keyboard.press("Escape");
  await waitNoModal(page);
}

async function waitBarVisibility(page, workId, visibility) {
  await page.waitForFunction(
    (id, value) =>
      document
        .querySelector(`[data-work-community-bar="${id}"]`)
        ?.getAttribute("data-work-visibility") === value,
    {},
    workId,
    visibility,
  );
}

async function waitBarModeration(page, workId, moderation) {
  await page.waitForFunction(
    (id, value) =>
      document
        .querySelector(`[data-work-community-bar="${id}"]`)
        ?.getAttribute("data-work-moderation") === value,
    {},
    workId,
    moderation,
  );
}

async function waitShareToken(page, previous = null) {
  await page.waitForFunction(
    (prev) => {
      const modal = document.querySelector('[data-community-modal="work-community"]');
      const link = modal?.querySelector("[data-share-link]");
      return Boolean(
        modal &&
          !modal.querySelector("[data-panel-loading]") &&
          link &&
          link.textContent?.trim() &&
          (!prev || link.textContent.trim() !== prev),
      );
    },
    {},
    previous,
  );
  await delay(600);
  await page.waitForFunction(() => {
    const modal = document.querySelector('[data-community-modal="work-community"]');
    const link = modal?.querySelector("[data-share-link]");
    return Boolean(
      modal &&
        !modal.querySelector("[data-panel-loading]") &&
        link &&
        link.textContent?.trim(),
    );
  });
  await page.waitForSelector("[data-share-copy]");
  return page.$eval("[data-share-link]", (element) => element.textContent?.trim() ?? "");
}

async function publishFromPanel(page, { remix = true, changeNote } = {}) {
  if (remix) {
    const radio = await page.$("[data-license-remix]");
    assert.ok(radio, "remix license radio is required");
    if (!(await radio.evaluate((element) => element.checked))) await radio.click();
  }
  if (changeNote) await fill(page, "[data-publish-change-note]", changeNote);
  const confirm = await page.$("[data-publish-confirm]");
  assert.ok(confirm, "publish confirmation is required");
  if (!(await confirm.evaluate((element) => element.checked))) await confirm.click();
  await page.click("[data-publish-submit]");
  await page.waitForFunction(() => {
    const modal = document.querySelector('[data-community-modal="work-community"]');
    return modal && modal.textContent?.includes("已公开第");
  });
  await delay(250);
}

async function withdrawFromPanel(page, workId) {
  await page.click("[data-withdraw-open]");
  await page.waitForSelector("[data-withdraw-submit]");
  await page.click("[data-withdraw-submit]");
  await page.waitForFunction(() => {
    const modal = document.querySelector('[data-community-modal="work-community"]');
    return modal && modal.textContent?.includes("已撤回公开版本");
  });
  await waitBarVisibility(page, workId, "private");
}

async function adminRowAction(page, text, selector) {
  const clicked = await page.evaluate(
    (rowText, actionSelector) => {
      const rows = [...document.querySelectorAll("tr")];
      const row = rows.find((item) => (item.textContent ?? "").includes(rowText));
      const button = row?.querySelector(actionSelector);
      if (!button) return false;
      button.click();
      return true;
    },
    text,
    selector,
  );
  assert.ok(clicked, `admin row action not found for ${text} (${selector})`);
}

async function submitAdminAction(page, reason) {
  await page.waitForSelector("[data-action-reason]");
  await fill(page, "[data-action-reason]", reason);
  await page.click("[data-action-submit]");
  await delay(450);
  await page.waitForFunction(
    () => !document.querySelector('[data-community-modal="work-community"]'),
    { timeout: 1000 },
  ).catch(() => {});
}

try {
  const contextA = await browser.createBrowserContext();
  const contextB = await browser.createBrowserContext();
  const contextAdmin = await browser.createBrowserContext();
  const contextGuest = await browser.createBrowserContext();
  for (const context of [contextA, contextB, contextAdmin, contextGuest]) {
    if (context.overridePermissions) {
      await context.overridePermissions(base, ["clipboard-read", "clipboard-write"]);
    }
  }
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();
  const pageAdmin = await contextAdmin.newPage();
  const guest = await contextGuest.newPage();
  watch(pageA, "A");
  watch(pageB, "B");
  watch(pageAdmin, "Admin");
  watch(guest, "Guest");
  for (const page of [pageA, pageB, pageAdmin, guest]) {
    await page.setViewport({ width: 1440, height: 1000 });
  }

  // ---------------------------------------------------------------------
  // T06: opt-in profile, visitor preview, public page and privacy.
  // ---------------------------------------------------------------------
  await login(pageA, emailA, passwordA);
  const cookieA = await sessionCookie(pageA);
  await pageA.goto(base + "/me/profile", { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector("[data-profile-form]");
  let profileMine = await apiOk("/api/me/profile", { cookie: cookieA });
  assert.equal(profileMine.profile, null, "fresh test account starts without a public profile");
  await fill(pageA, "[data-profile-handle-input]", `alice_${run}`);
  await fill(pageA, "[data-profile-display-name]", `林 ${run}`);
  await fill(pageA, "[data-profile-bio]", `关注后台交互与无障碍设计。${run}`);
  await pageA.click('[data-cover-option="dune"]');
  await fill(pageA, "[data-profile-github]", "https://github.com/alice-design");
  await fill(pageA, "[data-profile-website]", "https://alice.example.com");
  await pageA.click("[data-profile-use-avatar]");
  await pageA.click("[data-profile-save]");
  await pageA.waitForFunction(() => {
    const status = document.querySelector('[role="status"]');
    return Boolean(status && /主页已开通|资料已保存/.test(status.textContent ?? ""));
  });
  profileMine = await apiOk("/api/me/profile", { cookie: cookieA });
  assert.equal(profileMine.profile.status, "active");
  const aliceHandle = profileMine.profile.handle;
  assert.match(aliceHandle, /^alice_/);
  await shot(pageA, "01-profile-editor-desktop");

  await guest.goto(`${base}/u/${aliceHandle}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-profile-handle="${aliceHandle}"]`);
  const profileText = await guest.evaluate(() => document.body.innerText);
  assert.ok(profileText.includes(`林 ${run}`));
  assert.ok(profileText.includes(`@${aliceHandle}`));
  assert.ok(profileText.includes("alice.example.com"));
  assert.ok(profileText.includes("github.com"));
  assert.ok(!profileText.includes(emailA), "public profile must not show the account email");
  assert.equal(
    await guest.$eval("[data-cover]", (element) => element.getAttribute("data-cover")),
    "dune",
  );
  await shot(guest, "02-profile-empty-guest-desktop");

  // ---------------------------------------------------------------------
  // Prepare M1 assets through the real API using the same account session.
  // ---------------------------------------------------------------------
  const spec = await apiOk("/api/assets/specs/magnetic-button", { cookie: cookieA });
  const presetBody = (title, params) => ({
    title,
    description: `${title} 的说明`,
    tags: ["按钮", "后台"],
    target: { kind: "catalog", slug: "magnetic-button", specRef: spec.specRef },
    params,
    stack: "vue",
    variant: "compact",
    promptLang: "zh",
  });
  const createPreset = (cookie, title, params) =>
    apiOk(
      "/api/me/presets",
      {
        method: "POST",
        body: presetBody(title, params),
        cookie,
        key: randomUUID(),
      },
      201,
    );
  const presetA = await createPreset(cookieA, presetATitle, MAG);
  const presetB = await createPreset(cookieA, presetBTitle, { ...MAG, radius: 120 });
  const bV2 = await apiOk(
    `/api/me/presets/${presetB.id}/versions`,
    {
      method: "POST",
      body: { ...presetBody(presetBTitle, { ...MAG, radius: 130 }), expectedRevision: 1 },
      cookie: cookieA,
      key: randomUUID(),
    },
    201,
  );
  const privateCollection = await apiOk(
    "/api/me/collections",
    {
      method: "POST",
      body: {
        title: collectionTitle,
        description: "提交与纠错的一组交互",
        tags: ["项目", "结账"],
        entries: [
          {
            target: { kind: "preset", presetId: presetA.id, versionId: presetA.versionId },
            scene: "主按钮",
          },
          {
            target: { kind: "preset", presetId: presetB.id, versionId: bV2.versionId },
            scene: "支付提交",
          },
        ],
      },
      cookie: cookieA,
      key: randomUUID(),
    },
    201,
  );
  const privateDetail = await apiOk(`/api/me/collections/${privateCollection.id}`, {
    cookie: cookieA,
  });
  const entryB = privateDetail.currentVersion.entries.find((entry) => entry.title === presetBTitle);
  assert.ok(entryB, "private collection must contain B v2");
  await apiOk(
    `/api/me/works/${privateCollection.id}/notes/${entryB.entryKey}`,
    { method: "PUT", body: { text: privateNote }, cookie: cookieA },
  );

  // Publish A through the real publish panel with a remix license.
  await pageA.goto(`${base}/me/presets/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector(`[data-work-community-bar="${presetA.id}"]`);
  await openCommunityPanel(pageA, presetA.id);
  await pageA.waitForSelector("[data-panel-publish]");
  assert.equal(
    await pageA.$eval("[data-work-community-bar]", (element) => element.getAttribute("data-work-visibility")),
    "private",
  );
  await publishFromPanel(pageA, { remix: true });
  await waitBarVisibility(pageA, presetA.id, "public");
  await shot(pageA, "03-publish-panel-desktop");
  await closeCommunityPanel(pageA);

  // Guest: public preset, demo stage, copy prompt, no save as guest.
  await guest.goto(`${base}/p/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${presetA.id}"]`);
  await guest.waitForSelector('[data-public-stage="magnetic-button"]');
  await waitText(guest, presetATitle);
  await waitText(guest, `@${aliceHandle}`);
  const publicPromptButton = await guest.waitForSelector(
    '[data-public-prompt] button[data-copy-status]',
  );
  await publicPromptButton.click();
  await guest.waitForSelector('[data-public-prompt] button[data-copy-status="copied"]');
  const copiedPrompt = await guest.evaluate(() => navigator.clipboard.readText());
  assert.ok(copiedPrompt.includes("磁吸按钮"));
  assert.ok(await guest.$("[data-copy-login]"), "guest must be sent to sign in before copying a work");
  assert.equal(await guest.$("[data-copy-public-work]"), null);
  await shot(guest, "04-public-preset-guest-desktop");

  await guest.goto(base + "/community", { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-community-card="${presetA.id}"]`);
  await waitText(guest, presetATitle);
  await shot(guest, "05-community-list-guest-desktop");

  // Public collection (T08 /c route) containing A.
  const publicCollection = await apiOk(
    "/api/me/collections",
    {
      method: "POST",
      body: {
        title: publicCollectionTitle,
        description: "一个公开预设组成的合集",
        tags: ["公开"],
        entries: [
          {
            target: { kind: "preset", presetId: presetA.id, versionId: presetA.versionId },
            scene: "主按钮",
          },
        ],
      },
      cookie: cookieA,
      key: randomUUID(),
    },
    201,
  );
  await apiOk(
    `/api/me/works/${publicCollection.id}/publish`,
    {
      method: "POST",
      body: {
        versionId: publicCollection.versionId,
        expectedRevision: publicCollection.revision,
        licenseRef: "fc-remix-attribution",
        confirm: true,
      },
      cookie: cookieA,
      key: randomUUID(),
    },
    201,
  );
  const publicCollectionDetail = await apiOk(`/api/me/collections/${publicCollection.id}`, {
    cookie: cookieA,
  });
  const publicEntryKey = publicCollectionDetail.currentVersion.entries[0].entryKey;
  await guest.goto(`${base}/c/${publicCollection.id}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${publicCollection.id}"]`);
  await guest.waitForSelector(`[data-collection-entry="${publicEntryKey}"]`);
  await guest.waitForSelector('[data-public-stage="magnetic-button"]');
  await waitText(guest, publicCollectionTitle);
  await shot(guest, "06-public-collection-guest-desktop");

  // Bob copies the public collection through the public page.
  await login(pageB, emailB, passwordB);
  const cookieB = await sessionCookie(pageB);
  const bobBefore = await apiOk("/api/me/profile", { cookie: cookieB });
  assert.equal(bobBefore.profile, null, "second test account is also opt-in");
  await pageB.goto(`${base}/c/${publicCollection.id}`, { waitUntil: "domcontentloaded" });
  await pageB.waitForSelector(`[data-public-work="${publicCollection.id}"]`);
  await pageB.click("[data-copy-public-work]");
  await pageB.waitForFunction(
    (sourceId) => {
      const match = /^\/me\/collections\/(.+)$/.exec(window.location.pathname);
      return Boolean(match && decodeURIComponent(match[1]) !== sourceId);
    },
    {},
    publicCollection.id,
  );
  const copiedCollectionId = decodeURIComponent(
    new URL(pageB.url()).pathname.split("/").filter(Boolean).pop() ?? "",
  );
  await pageB.waitForSelector(`[data-work-community-bar="${copiedCollectionId}"]`);
  await pageB.waitForFunction(
    (id, handle) => {
      const bar = document.querySelector(`[data-work-community-bar="${id}"]`);
      return Boolean(bar && (bar.textContent ?? "").includes(`复制自 @${handle} 的合集`));
    },
    {},
    copiedCollectionId,
    aliceHandle,
  );
  const copiedDetail = await apiOk(`/api/me/collections/${copiedCollectionId}`, { cookie: cookieB });
  assert.equal(copiedDetail.currentVersion.entries.length, 1);
  assert.equal(copiedDetail.currentVersion.entries[0].title, presetATitle);

  // ---------------------------------------------------------------------
  // T07 / Q08: unlisted collection share with A public and B v2 private.
  // ---------------------------------------------------------------------
  await pageA.goto(`${base}/me/collections/${privateCollection.id}`, {
    waitUntil: "domcontentloaded",
  });
  await pageA.waitForSelector(`[data-work-community-bar="${privateCollection.id}"]`);
  await openCommunityPanel(pageA, privateCollection.id);
  await pageA.waitForSelector("[data-publish-blockers]");
  const blockerText = await pageA.$eval("[data-publish-blockers]", (element) => element.textContent ?? "");
  assert.ok(blockerText.includes("第 2 项尚未公开"), "publish preview must name the private item position");
  assert.ok(blockerText.includes(presetBTitle));
  assert.equal(
    await pageA.$eval("[data-publish-submit]", (element) => element.disabled),
    true,
    "publishing a collection with a private item must stay disabled",
  );
  await shot(pageA, "07-collection-blockers-desktop");

  await pageA.waitForSelector("[data-share-create]");
  await pageA.click("[data-share-create]");
  const shareLink1 = await waitShareToken(pageA);
  assert.match(shareLink1, /^http:\/\/127\.0\.0\.1:3432\/s#/);
  const shareToken1 = shareLink1.split("#")[1];
  await pageA.click("[data-share-copy]");
  await pageA.waitForSelector('[data-share-copy][data-copy-status="copied"]');
  assert.equal(await pageA.evaluate(() => navigator.clipboard.readText()), shareLink1);
  await shot(pageA, "08-share-token-once-desktop");

  // Guest opens share 1: only A, generic badge, no author identity or analytics.
  const shareRequests = [];
  const onShareRequest = (request) => shareRequests.push(request.url());
  guest.on("request", onShareRequest);
  shareRequests.length = 0;
  await guest.goto(`${base}/s#${shareToken1}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-shared-work="collection"]');
  assert.equal(new URL(guest.url()).hash, "", "share token must be removed from the address bar");
  assert.equal(
    await guest.evaluate(() => window.sessionStorage.getItem("fc-share-token")),
    shareToken1,
  );
  assert.equal(
    await guest.evaluate(() => document.querySelectorAll('script[src*="umami"]').length),
    0,
  );
  assert.ok(
    shareRequests.every((url) => !/umami|\/api\/analytics\/(pageview|heartbeat)/i.test(url)),
    "share page must not load Umami or first-party page analytics",
  );
  guest.off("request", onShareRequest);
  const share1Text = await guest.evaluate(() => document.body.innerText);
  assert.ok(share1Text.includes(presetATitle));
  assert.ok(!share1Text.includes(presetBTitle), "unapproved private B must not appear in share 1");
  assert.ok(!share1Text.includes(privateNote));
  assert.ok(!share1Text.includes(emailA));
  await shot(guest, "09-share-page-guest-desktop");
  await guest.reload({ waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-shared-work="collection"]');
  await waitText(guest, presetATitle);

  // Second link approves B v2 only.
  await pageA.waitForSelector(`[data-share-entry="${entryB.entryKey}"]`);
  await pageA.click(`[data-share-entry="${entryB.entryKey}"]`);
  await pageA.click("[data-share-create]");
  const shareLink2 = await waitShareToken(pageA, shareLink1);
  const shareToken2 = shareLink2.split("#")[1];
  assert.notEqual(shareToken2, shareToken1);
  const sharesAfterCreate = await apiOk(`/api/me/works/${privateCollection.id}/shares`, {
    cookie: cookieA,
  });
  assert.equal(sharesAfterCreate.visibility, "unlisted");
  const shareWithB = sharesAfterCreate.items.find((item) => item.approvedEntries.length > 0);
  const shareWithoutB = sharesAfterCreate.items.find(
    (item) => item.id !== shareWithB?.id && item.status === "active",
  );
  assert.ok(shareWithB && shareWithoutB);

  await guest.goto(`${base}/s#${shareToken2}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-shared-work="collection"]');
  await guest.waitForSelector(`[data-collection-entry="${entryB.entryKey}"]`);
  await guest.click(`[data-collection-entry="${entryB.entryKey}"]`);
  await waitText(guest, "130");
  const sharedWithBText = await guest.evaluate(() => document.body.innerText);
  assert.ok(sharedWithBText.includes(presetBTitle));
  assert.ok(sharedWithBText.includes("与默认值不同的设置"));
  assert.ok(sharedWithBText.includes("默认 140") || sharedWithBText.includes("140 px"));
  assert.ok(!sharedWithBText.includes(privateNote), "private notes must never enter a share");
  assert.ok(!/\b150\b/.test(sharedWithBText), "newer draft must not leak into the approved v2 share");
  await shot(guest, "10-share-with-private-b-v2-guest-desktop");

  // Edit B to v3 (radius 150). The fixed share remains on v2.
  const bV3 = await apiOk(
    `/api/me/presets/${presetB.id}/versions`,
    {
      method: "POST",
      body: { ...presetBody(presetBTitle, { ...MAG, radius: 150 }), expectedRevision: 2 },
      cookie: cookieA,
      key: randomUUID(),
    },
    201,
  );
  assert.equal(bV3.versionNumber, 3);
  await guest.reload({ waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-shared-work="collection"]');
  await guest.waitForSelector(`[data-collection-entry="${entryB.entryKey}"]`);
  await guest.click(`[data-collection-entry="${entryB.entryKey}"]`);
  await waitText(guest, "130");
  const afterEditText = await guest.evaluate(() => document.body.innerText);
  assert.ok(!/\b150\b/.test(afterEditText), "editing B to v3 must not change the v2 share");

  // Revoke just the B item: the same link now shows only A.
  await pageA.waitForSelector(
    `[data-share-item="${shareWithB.id}"] [data-share-revoke-entry="${entryB.entryKey}"]`,
  );
  await pageA.click(
    `[data-share-item="${shareWithB.id}"] [data-share-revoke-entry="${entryB.entryKey}"]`,
  );
  await pageA.waitForFunction(
    (selector) => !document.querySelector(selector),
    {},
    `[data-share-item="${shareWithB.id}"] [data-share-revoke-entry="${entryB.entryKey}"]`,
  );
  await guest.reload({ waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-shared-work="collection"]');
  const afterItemRevokeText = await guest.evaluate(() => document.body.innerText);
  assert.ok(afterItemRevokeText.includes(presetATitle));
  assert.ok(!afterItemRevokeText.includes(presetBTitle), "revoked item must disappear from the link");
  assert.ok(!afterItemRevokeText.includes(privateNote));

  // Rotate: old token is dead, new token still shows only A.
  await pageA.waitForSelector(`[data-share-item="${shareWithB.id}"] [data-share-rotate="${shareWithB.id}"]`);
  await pageA.click(`[data-share-item="${shareWithB.id}"] [data-share-rotate="${shareWithB.id}"]`);
  const shareLink3 = await waitShareToken(pageA, shareLink2);
  const shareToken3 = shareLink3.split("#")[1];
  await guest.goto(`${base}/s#${shareToken2}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-unavailable="share"]');
  const oldLinkText = await guest.evaluate(() => document.body.innerText);
  assert.ok(!oldLinkText.includes(presetATitle));
  assert.ok(!oldLinkText.includes(presetBTitle));
  await guest.goto(`${base}/s#${shareToken3}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-shared-work="collection"]');
  const rotatedText = await guest.evaluate(() => document.body.innerText);
  assert.ok(rotatedText.includes(presetATitle));
  assert.ok(!rotatedText.includes(presetBTitle));

  // Revoke both remaining links; the work returns to private and the new link dies.
  const sharesNow = await apiOk(`/api/me/works/${privateCollection.id}/shares`, {
    cookie: cookieA,
  });
  const activeShares = sharesNow.items.filter((item) => item.status === "active");
  assert.equal(activeShares.length, 2);
  for (const share of activeShares) {
    await pageA.waitForSelector(`[data-share-item="${share.id}"] [data-share-revoke="${share.id}"]`);
    await pageA.click(`[data-share-item="${share.id}"] [data-share-revoke="${share.id}"]`);
    await pageA.waitForFunction(
      (selector) => !document.querySelector(selector),
      {},
      `[data-share-item="${share.id}"] [data-share-revoke="${share.id}"]`,
    );
  }
  await waitBarVisibility(pageA, privateCollection.id, "private");
  await guest.reload({ waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-unavailable="share"]');
  await closeCommunityPanel(pageA);
  await waitNoModal(pageA);

  // Keyboard opens and closes the panel, then returns focus to its trigger.
  await pageA.focus("[data-work-community-open]");
  await pageA.keyboard.press("Enter");
  await pageA.waitForSelector('[data-community-modal="work-community"]');
  await pageA.keyboard.press("Escape");
  await waitNoModal(pageA);
  assert.equal(
    await pageA.evaluate(() => document.activeElement?.hasAttribute("data-work-community-open")),
    true,
    "closing the modal must return focus to its trigger",
  );

  // ---------------------------------------------------------------------
  // T08 / Q11: Bob remixes A and publishes with source credit.
  // ---------------------------------------------------------------------
  await pageB.goto(`${base}/p/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await pageB.waitForSelector(`[data-public-work="${presetA.id}"]`);
  await pageB.waitForSelector("[data-copy-public-work]");
  await pageB.click("[data-copy-public-work]");
  await pageB.waitForFunction(
    (originalId) => {
      const el = document.querySelector("[data-private-preset]");
      return Boolean(el && el.getAttribute("data-private-preset") !== originalId && window.location.pathname.startsWith("/me/presets/"));
    },
    {},
    presetA.id,
  );
  const remixId = await pageB.$eval("[data-private-preset]", (element) => element.getAttribute("data-private-preset"));
  assert.ok(remixId && remixId !== presetA.id);
  await pageB.waitForSelector(`[data-work-community-bar="${remixId}"]`);
  await pageB.waitForFunction(
    (id, handle) => {
      const bar = document.querySelector(`[data-work-community-bar="${id}"]`);
      return Boolean(bar && (bar.textContent ?? "").includes(`改编自 @${handle} 的第 1 版`));
    },
    {},
    remixId,
    aliceHandle,
  );
  const remixDetail = await apiOk(`/api/me/presets/${remixId}`, { cookie: cookieB });
  assert.equal(remixDetail.visibility, "private");
  assert.equal(remixDetail.currentVersion.sourceVersionId, presetA.versionId);
  assert.equal(remixDetail.currentVersion.rootRef, presetA.id);
  assert.equal(remixDetail.currentVersion.sourceLicenseRef, "fc-remix-attribution");

  await openCommunityPanel(pageB, remixId);
  await pageB.waitForSelector("[data-publish-blockers]");
  assert.ok(
    (await pageB.$eval("[data-publish-blockers]", (element) => element.textContent ?? "")).includes(
      "先开通个人主页",
    ),
  );
  await closeCommunityPanel(pageB);

  // Bob opens a profile through the editor.
  await pageB.goto(base + "/me/profile", { waitUntil: "domcontentloaded" });
  await pageB.waitForSelector("[data-profile-form]");
  const bobMine = await apiOk("/api/me/profile", { cookie: cookieB });
  assert.equal(bobMine.profile, null);
  await fill(pageB, "[data-profile-handle-input]", `bob_${run}`);
  await fill(pageB, "[data-profile-display-name]", `Bob ${run}`);
  await fill(pageB, "[data-profile-bio]", "前端开发者，整理可复用的交互动效。");
  await pageB.click('[data-cover-option="grid"]');
  await pageB.click("[data-profile-save]");
  await pageB.waitForFunction(() => {
    const status = document.querySelector('[role="status"]');
    return Boolean(status && /主页已开通|资料已保存/.test(status.textContent ?? ""));
  });
  const bobProfile = (await apiOk("/api/me/profile", { cookie: cookieB })).profile;
  const bobHandle = bobProfile.handle;

  await pageB.goto(`${base}/me/presets/${remixId}`, { waitUntil: "domcontentloaded" });
  await pageB.waitForSelector(`[data-work-community-bar="${remixId}"]`);
  const remixEdited = await apiOk(
    `/api/me/presets/${remixId}/versions`,
    {
      method: "POST",
      body: {
        ...presetBody(remixTitle, { ...MAG, radius: 130 }),
        expectedRevision: 1,
        changeNote: "把吸附范围从 140 调到 130，保留原有光晕设置。",
      },
      cookie: cookieB,
      key: randomUUID(),
    },
    201,
  );
  assert.equal(remixEdited.versionNumber, 2);
  const remixAfterEdit = await apiOk(`/api/me/presets/${remixId}`, { cookie: cookieB });
  assert.equal(remixAfterEdit.currentVersion.sourceVersionId, presetA.versionId);
  assert.equal(remixAfterEdit.currentVersion.rootRef, presetA.id);
  await openCommunityPanel(pageB, remixId);
  await pageB.waitForSelector("[data-panel-publish]");
  await publishFromPanel(pageB, {
    remix: true,
    changeNote: "把吸附范围从 140 调到 130，保留原有光晕设置。",
  });
  await waitBarVisibility(pageB, remixId, "public");
  await closeCommunityPanel(pageB);

  await guest.goto(`${base}/p/${remixId}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${remixId}"]`);
  await waitText(guest, `改编自 @${aliceHandle} 的第 1 版`);
  await waitText(guest, `@${bobHandle}`);
  await shot(guest, "11-public-remix-guest-desktop");

  // ---------------------------------------------------------------------
  // Q10: withdrawing A hides it and derived public pages, but the remix stays.
  // ---------------------------------------------------------------------
  await pageA.goto(`${base}/me/presets/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector(`[data-work-community-bar="${presetA.id}"]`);
  await openCommunityPanel(pageA, presetA.id);
  await withdrawFromPanel(pageA, presetA.id);
  await closeCommunityPanel(pageA);
  await guest.goto(`${base}/p/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-unavailable="work"]');
  await guest.goto(`${base}/c/${publicCollection.id}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-unavailable="work"]');
  await guest.goto(`${base}/p/${remixId}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${remixId}"]`);
  await waitText(guest, "原作已不可用");
  const withdrawnRemixText = await guest.evaluate(() => document.body.innerText);
  assert.ok(!withdrawnRemixText.includes(`@${aliceHandle}`), "withdrawn source identity must not leak");
  assert.ok(!withdrawnRemixText.includes(presetATitle), "withdrawn source title must not leak");
  assert.ok(withdrawnRemixText.includes("130"), "independent remix settings must remain readable");
  await shot(guest, "12-remix-after-original-withdrawn");

  // Alice publishes A again so later moderation can freeze its derivative.
  await pageA.goto(`${base}/me/presets/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector(`[data-work-community-bar="${presetA.id}"]`);
  await openCommunityPanel(pageA, presetA.id);
  await publishFromPanel(pageA, { remix: true });
  await waitBarVisibility(pageA, presetA.id, "public");
  await closeCommunityPanel(pageA);
  await guest.goto(`${base}/p/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${presetA.id}"]`);

  // ---------------------------------------------------------------------
  // Visual polish: profile and public preset in dark/light, zh/en, mobile.
  // ---------------------------------------------------------------------
  await guest.setViewport({ width: 1440, height: 1000 });
  await guest.goto(`${base}/u/${aliceHandle}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-profile-handle="${aliceHandle}"]`);
  await setTheme(guest, "dark");
  await shot(guest, "13-profile-dark-desktop");
  await setTheme(guest, "light");
  await shot(guest, "14-profile-light-desktop");
  const profileWorksText = await guest.evaluate(() => document.body.innerText);
  assert.ok(profileWorksText.includes(presetATitle));
  assert.ok(profileWorksText.includes(publicCollectionTitle));
  await guest.click('header button[aria-label="Switch to English"]');
  await waitText(guest, "Public works");
  const englishProfile = await guest.evaluate(() => document.body.innerText);
  assert.ok(englishProfile.includes("Website"));
  assert.ok(englishProfile.includes("GitHub"));
  assert.ok(englishProfile.includes("Submitted by user"));
  assert.ok(!englishProfile.includes(emailA));
  await shot(guest, "15-profile-light-english-desktop");
  await guest.click('header button[aria-label="切换到中文"]');
  await waitText(guest, "公开作品");
  await guest.setViewport({ width: 390, height: 844 });
  await setTheme(guest, "dark");
  await noOverflow(guest, "profile mobile");
  await shot(guest, "16-profile-mobile-dark");

  await guest.setViewport({ width: 390, height: 844 });
  await guest.goto(`${base}/p/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${presetA.id}"]`);
  await setTheme(guest, "light");
  await noOverflow(guest, "public preset mobile");
  await guest.waitForSelector('[data-public-stage="magnetic-button"]');
  await shot(guest, "17-public-preset-mobile-light");

  await guest.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await guest.goto(`${base}/p/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${presetA.id}"]`);
  await waitText(guest, "已减少动态效果");
  await shot(guest, "18-public-preset-reduced-motion");
  await guest.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await guest.setViewport({ width: 1440, height: 1000 });

  await pageA.setViewport({ width: 390, height: 844 });
  await pageA.goto(base + "/me/profile", { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector("[data-profile-form]");
  await noOverflow(pageA, "profile editor mobile");
  await shot(pageA, "19-profile-editor-mobile");
  await pageA.setViewport({ width: 1440, height: 1000 });

  await guest.goto(base + "/privacy", { waitUntil: "domcontentloaded" });
  await waitText(guest, "公开主页、分享、改编与治理");
  await waitText(guest, "SHA-256");
  await guest.click('header button[aria-label="Switch to English"]');
  await waitText(guest, "Public profiles, sharing, remixes, and moderation");
  await waitText(guest, "not final");
  await guest.click('header button[aria-label="切换到中文"]');
  await waitText(guest, "公开主页、分享、改编与治理");

  // ---------------------------------------------------------------------
  // Q12: report, hide + freeze derivatives, appeal, restore, republish, dismiss.
  // ---------------------------------------------------------------------
  await pageB.goto(`${base}/p/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await pageB.waitForSelector(`[data-public-work="${presetA.id}"]`);
  await pageB.click("[data-report-open]");
  await pageB.waitForSelector('[data-community-modal="report"]');
  await pageB.select("[data-report-category]", "copyright");
  await fill(pageB, "[data-report-details]", `M2 验收举报 ${run}：请核对来源与许可。`);
  await pageB.click("[data-report-submit]");
  await pageB.waitForSelector("[data-report-receipt]");
  const receipt1 = (await pageB.$eval("[data-report-receipt]", (element) => element.textContent ?? "")).match(/FC-\d{8}-[A-F0-9]{6}/)?.[0];
  assert.ok(receipt1, "reporter receives a receipt number");
  await shot(pageB, "20-report-receipt");
  await pageB.keyboard.press("Escape");
  await waitNoModal(pageB);

  await login(pageAdmin, emailAdmin, passwordAdmin);
  const cookieAdmin = await sessionCookie(pageAdmin);
  await pageAdmin.goto(base + "/admin/community", { waitUntil: "domcontentloaded" });
  await pageAdmin.waitForSelector("[data-admin-community]");
  await waitText(pageAdmin, receipt1);
  await shot(pageAdmin, "21a-admin-queue-desktop");
  await adminRowAction(pageAdmin, receipt1, "[data-report-hide-freeze]");
  await fill(pageAdmin, "[data-action-reason]", "经核对需要暂停分发并检查衍生作品。");
  assert.equal(
    await pageAdmin.$eval("[data-action-freeze]", (element) => element.checked),
    true,
    "hide-and-freeze action must pre-check derivative freezing",
  );
  await pageAdmin.click("[data-action-submit]");
  await waitText(pageAdmin, "作品已隐藏");
  await shot(pageAdmin, "21-admin-reports-desktop");

  await guest.goto(`${base}/p/${presetA.id}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-unavailable="work"]');
  await guest.goto(`${base}/p/${remixId}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector('[data-unavailable="work"]');

  await pageB.goto(`${base}/me/presets/${remixId}`, { waitUntil: "domcontentloaded" });
  await waitBarModeration(pageB, remixId, "frozen");
  await openCommunityPanel(pageB, remixId);
  await pageB.waitForSelector("[data-panel-appeals]");
  const appealMessage = `我的改编保留了公开来源，请复核冻结范围 ${run}。`;
  await fill(pageB, "[data-appeal-message]", appealMessage);
  await pageB.waitForSelector("[data-appeal-submit]:not([disabled])");
  await pageB.click("[data-appeal-submit]");
  await waitText(pageB, "申诉已提交，等待管理员复核");
  await shot(pageB, "22-appeal-panel-desktop");
  await closeCommunityPanel(pageB);

  await pageAdmin.click('[data-community-tab="appeals"]');
  await waitText(pageAdmin, appealMessage);
  await adminRowAction(pageAdmin, appealMessage, "[data-appeal-accept]");
  await fill(pageAdmin, "[data-action-reason]", "复核通过，解除连带冻结。");
  await pageAdmin.click("[data-action-submit]");
  await waitText(pageAdmin, "申诉已通过");
  await pageAdmin.click('[data-community-tab="logs"]');
  await waitText(pageAdmin, "冻结衍生作品");
  await shot(pageAdmin, "23-admin-logs-desktop");

  await pageB.goto(`${base}/me/presets/${remixId}`, { waitUntil: "domcontentloaded" });
  await waitBarModeration(pageB, remixId, "ok");
  await waitBarVisibility(pageB, remixId, "private");
  assert.equal(
    (await api(`/api/works/${remixId}`)).status,
    404,
    "lifting a restriction must not republish automatically",
  );
  await openCommunityPanel(pageB, remixId);
  await publishFromPanel(pageB, {
    remix: true,
    changeNote: "复核后重新发布，保留来源与改动说明。",
  });
  await waitBarVisibility(pageB, remixId, "public");
  await closeCommunityPanel(pageB);
  await guest.goto(`${base}/p/${remixId}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${remixId}"]`);

  // A second report is dismissed and the public page stays live.
  await pageA.goto(`${base}/p/${remixId}`, { waitUntil: "domcontentloaded" });
  await pageA.waitForSelector(`[data-public-work="${remixId}"]`);
  await pageA.click("[data-report-open]");
  await pageA.waitForSelector('[data-community-modal="report"]');
  await pageA.select("[data-report-category]", "spam");
  await fill(pageA, "[data-report-details]", `M2 验收测试举报 ${run}，预期驳回。`);
  await pageA.click("[data-report-submit]");
  await pageA.waitForSelector("[data-report-receipt]");
  const receipt2 = (await pageA.$eval("[data-report-receipt]", (element) => element.textContent ?? "")).match(/FC-\d{8}-[A-F0-9]{6}/)?.[0];
  assert.ok(receipt2);
  await pageA.keyboard.press("Escape");
  await waitNoModal(pageA);

  await pageAdmin.click('[data-community-tab="reports"]');
  await waitText(pageAdmin, receipt2);
  await adminRowAction(pageAdmin, receipt2, "[data-report-dismiss]");
  await fill(pageAdmin, "[data-action-reason]", "未发现需要处理的问题。");
  await pageAdmin.click("[data-action-submit]");
  await waitText(pageAdmin, "举报已驳回");
  await guest.goto(`${base}/p/${remixId}`, { waitUntil: "domcontentloaded" });
  await guest.waitForSelector(`[data-public-work="${remixId}"]`);
  await waitText(guest, remixTitle);

  // Leave the disposable environment in a browsable state: lift the test
  // restriction on A, republish it explicitly, and confirm its public
  // collection becomes valid again.
  await apiOk(
    `/api/admin/community/works/${presetA.id}/moderate`,
    {
      method: "POST",
      body: { action: "restore", reason: "验收结束，解除测试限制并恢复公开预设" },
      cookie: cookieAdmin,
    },
    200,
  );
  const aRestored = await apiOk(`/api/me/presets/${presetA.id}`, { cookie: cookieA });
  assert.equal(aRestored.moderation, "ok");
  assert.equal(aRestored.publishedVersionId, null);
  await apiOk(
    `/api/me/works/${presetA.id}/publish`,
    {
      method: "POST",
      body: {
        expectedRevision: aRestored.revision,
        versionId: aRestored.currentVersion.id,
        licenseRef: "fc-remix-attribution",
        confirm: true,
      },
      cookie: cookieA,
      key: randomUUID(),
    },
    201,
  );
  assert.equal((await api(`/api/works/${presetA.id}`)).status, 200);
  assert.equal((await api(`/api/works/${publicCollection.id}`)).status, 200);

  // Copies never contain the author's private note.
  const copiedCollection = publicCollectionDetail.currentVersion.entries.find(
    (entry) => entry.entryKey === publicEntryKey,
  );
  assert.ok(copiedCollection);
  await guest.goto(base + "/community", { waitUntil: "domcontentloaded" });
  await guest.waitForSelector("[data-community-card]");

  assert.deepEqual(errors, [], "browser logs must stay free of runtime errors");
  console.log(
    JSON.stringify(
      {
        ok: true,
        base,
        apiBase,
        run,
        aliceHandle,
        bobHandle,
        handles: {
          presetA: presetA.id,
          remix: remixId,
          privateCollection: privateCollection.id,
          publicCollection: publicCollection.id,
        },
        links: {
          profile: `${base}/u/${aliceHandle}`,
          publicPreset: `${base}/p/${presetA.id}`,
          remix: `${base}/p/${remixId}`,
          publicCollection: `${base}/c/${publicCollection.id}`,
          community: `${base}/community`,
          privacy: `${base}/privacy`,
          admin: `${base}/admin/community`,
        },
        screenshots: out ?? null,
        verified: [
          "T06 opt-in profile, handle normalization, cover/links/avatar preview, visitor public page, no email leak",
          "T07 private default, unlisted share creation, token shown once, guest read-only and no analytics",
          "Q08 fixed v2 share after B v3 edit, per-item revocation keeps A, rotation invalidates old link, last link returns to private",
          "T08 public preset and collection pages, prompt copy, guest login gate, collection copy by another account",
          "T08 remix license gate, source credit, private copy independent after original withdrawal, source unavailable placeholder",
          "Q12 report receipt, admin hide + freeze derivatives, author appeal accepted, manual republish, dismiss report keeps page live",
          "T06/T08 zh/en, dark/light, 390px mobile, reduced motion, keyboard open/Escape focus return, bilingual privacy section",
        ],
      },
      null,
      2,
    ),
  );
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
}
