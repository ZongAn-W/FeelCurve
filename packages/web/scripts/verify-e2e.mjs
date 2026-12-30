import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

// Run against a local Web build and a disposable API database only.
// This flow registers a real account and records real analytics rows.
const base = (process.env.VERIFY_BASE ?? "http://127.0.0.1:3410").replace(/\/+$/, "");
const localHost = (host) => ["localhost", "127.0.0.1", "[::1]"].includes(host);
assert.ok(localHost(new URL(base).hostname), "VERIFY_BASE must be local");
const apiLogPath = process.env.VERIFY_API_LOG;
assert.ok(apiLogPath && existsSync(apiLogPath), "VERIFY_API_LOG must point to the running API stdout log");
const adminEmail = process.env.VERIFY_ADMIN_EMAIL;
const adminPassword = process.env.VERIFY_ADMIN_PASSWORD;
assert.ok(adminEmail && adminPassword, "VERIFY_ADMIN_EMAIL and VERIFY_ADMIN_PASSWORD are required (disposable database)");
const executablePath = [process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/chromium", "/usr/bin/google-chrome",
].find((file) => file && existsSync(file));
assert.ok(executablePath, "Set CHROME_PATH to a local Chromium or Edge executable");

const CHROME_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const campaign = "e2e_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const email = "verify-" + campaign + "@example.com";
const password = "VerifyE2E-Pass-2026!";
const local = new URL("/", base).origin;
const out = process.env.VERIFY_OUT;
if (out) mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({ headless: true, executablePath });
const errors = [];
let visitorPage;
let adminContext;
let adminPage;

function watchPage(page, label) {
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errors.push(label + " pageerror: " + error.message));
  page.on("console", (msg) => {
    if (/hydration|hydrating/i.test(msg.text())) errors.push(label + " console: " + msg.text());
  });
}

async function preparePage(page, locale) {
  await page.setViewport({ width: 1440, height: 1000 });
  await page.setUserAgent(CHROME_UA);
  await page.evaluateOnNewDocument((lang) => {
    try { localStorage.setItem("fc-locale", lang); } catch { /* about:blank */ }
  }, locale);
  if (process.env.VERIFY_API) {
    const api = new URL(process.env.VERIFY_API);
    assert.ok(localHost(api.hostname), "VERIFY_API must be local");
    await page.evaluateOnNewDocument((origin) => {
      const send = window.fetch.bind(window);
      window.fetch = (input, options) => send(
        typeof input === "string" && input.startsWith("https://feelcurve.com/api/")
          ? origin + input.slice("https://feelcurve.com".length) : input, options);
    }, api.origin);
  }
}

const pageview = (page) => page.waitForResponse(
  (response) => response.url().includes("/api/analytics/pageview") && response.request().method() === "POST",
  { timeout: 20000 },
);

async function waitForRegisterCode(targetEmail, timeoutMs = 25000) {
  const escaped = targetEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp("\\[mail:log\\]\\s+register code for " + escaped + ":\\s+(\\d{6})");
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (existsSync(apiLogPath)) {
      // Windows PowerShell redirection writes UTF-16LE with a BOM; accept both encodings.
      const raw = readFileSync(apiLogPath);
      const text = raw.length >= 2 && raw[0] === 0xff && raw[1] === 0xfe
        ? raw.toString("utf16le").replace(/^\uFEFF/, "")
        : raw.toString("utf8");
      const match = pattern.exec(text);
      if (match) return match[1];
    }
    await delay(200);
  }
  throw new Error("Timed out waiting for the register verification code in VERIFY_API_LOG");
}

try {
  await browser.defaultBrowserContext().overridePermissions(local, ["clipboard-read", "clipboard-write"]);
  visitorPage = await browser.newPage();
  watchPage(visitorPage, "visitor");
  await preparePage(visitorPage, "zh");

  // 1. Land with a unique campaign and confirm the first page view is accepted.
  const homeResponse = pageview(visitorPage);
  await visitorPage.goto(
    local + "/effects?utm_source=verify_e2e&utm_medium=campaign&utm_campaign=" + encodeURIComponent(campaign),
    { waitUntil: "domcontentloaded" },
  );
  assert.equal((await homeResponse).status(), 202);
  await visitorPage.waitForSelector("[data-effect-link=magnetic-button]");

  // 2. Move to the effect detail and copy once as a guest.
  await visitorPage.hover("[data-effect-card=magnetic-button]");
  await visitorPage.waitForFunction(() => {
    const link = document.querySelector("[data-effect-link=magnetic-button]");
    const body = link?.closest("div");
    return body && getComputedStyle(body).opacity === "1";
  });
  await delay(300);
  const detailResponse = pageview(visitorPage);
  await visitorPage.click("[data-effect-link=magnetic-button]");
  assert.equal((await detailResponse).status(), 202);
  await visitorPage.waitForFunction(() => location.pathname === "/effects/magnetic-button");
  const panelCopy = "header:has([role=tablist]) [data-copy-status]";
  await visitorPage.waitForSelector(panelCopy);
  const guestCopy = visitorPage.waitForResponse(
    (response) => response.url().endsWith("/api/effects/magnetic-button/copies") && response.request().method() === "POST",
    { timeout: 15000 },
  );
  await visitorPage.click(panelCopy);
  assert.equal((await guestCopy).status(), 200);
  await visitorPage.waitForSelector(panelCopy + '[data-copy-status="copied"]');

  // 3. Register with the emailed code and let the app return to the effect detail.
  await visitorPage.goto(local + "/register?next=" + encodeURIComponent("/effects/magnetic-button"), { waitUntil: "domcontentloaded" });
  await visitorPage.waitForSelector("#auth-email");
  await visitorPage.type("#auth-email", email);
  await visitorPage.evaluate(() => {
    const input = document.querySelector("#auth-code");
    const button = input?.parentElement?.querySelector("button");
    if (!button) throw new Error("Could not find the send-code button");
    button.click();
  });
  const code = await waitForRegisterCode(email);
  await visitorPage.type("#auth-code", code);
  await visitorPage.type("#auth-name", "Verify E2E");
  await visitorPage.type("#auth-password", password);
  await visitorPage.type("#auth-password-confirm", password);
  const registerResponse = visitorPage.waitForResponse(
    (response) => response.url().endsWith("/api/auth/register") && response.request().method() === "POST",
    { timeout: 20000 },
  );
  await visitorPage.click('form button[type="submit"]');
  assert.ok([200, 201].includes((await registerResponse).status()));
  await visitorPage.waitForFunction(() => location.pathname === "/effects/magnetic-button", { timeout: 20000 });

  // 4. Copy again while signed in with a fresh browser ID so the new account activates.
  await visitorPage.waitForSelector(panelCopy);
  await visitorPage.evaluate(() => localStorage.removeItem("fc-copy-browser"));
  const memberCopy = visitorPage.waitForResponse(
    (response) => response.url().endsWith("/api/effects/magnetic-button/copies") && response.request().method() === "POST",
    { timeout: 15000 },
  );
  await visitorPage.click(panelCopy);
  assert.equal((await memberCopy).status(), 200);
  await visitorPage.waitForSelector(panelCopy + '[data-copy-status="copied"]');

  // 5. Sign in as admin in a separate context and assert the attribution, funnel and cohort.
  adminContext = await browser.createBrowserContext();
  adminPage = await adminContext.newPage();
  watchPage(adminPage, "admin");
  await preparePage(adminPage, "zh");
  await adminPage.goto(local + "/login?next=" + encodeURIComponent("/admin"), { waitUntil: "domcontentloaded" });
  await adminPage.waitForSelector("#auth-email");
  await adminPage.type("#auth-email", adminEmail);
  await adminPage.type("#auth-password", adminPassword);
  const loginResponse = adminPage.waitForResponse(
    (response) => response.url().endsWith("/api/auth/login") && response.request().method() === "POST",
    { timeout: 20000 },
  );
  await adminPage.click('form button[type="submit"]');
  assert.equal((await loginResponse).status(), 200);
  await adminPage.waitForFunction(() => location.pathname.startsWith("/admin"), { timeout: 20000 });

  const growthResponse = adminPage.waitForResponse(
    (response) => response.url().includes("/api/admin/growth") && response.request().method() === "GET" && response.status() === 200,
    { timeout: 20000 },
  );
  await adminPage.goto(local + "/admin/growth", { waitUntil: "domcontentloaded" });
  const report = await (await growthResponse).json();
  await adminPage.waitForFunction((name) => document.body.innerText.includes(name), { timeout: 20000 }, campaign);

  const campaignRow = report.campaigns.find((row) => row.campaign === campaign);
  assert.ok(campaignRow, "campaign attribution row missing from /api/admin/growth");
  assert.equal(campaignRow.source, "verify_e2e");
  assert.equal(campaignRow.medium, "campaign");
  assert.ok(campaignRow.visitors >= 1, JSON.stringify(campaignRow));
  assert.ok(campaignRow.effectiveCopies >= 1, JSON.stringify(campaignRow));
  assert.equal(campaignRow.signups, 1, JSON.stringify(campaignRow));
  assert.equal(report.metrics.signups, 1);
  assert.equal(report.metrics.registeredAfterCore, 1);
  assert.equal(report.metrics.activatedUsers, 1);
  assert.ok(report.metrics.copyRate >= 0 && report.metrics.copyRate <= 100, String(report.metrics.copyRate));
  await adminPage.waitForFunction(
    (text) => document.body.innerText.includes(text),
    { timeout: 20000 },
    report.metrics.copyRate.toFixed(1) + "%",
  );
  const cohort = report.cohorts.find((row) => row.method === "email" && row.channel === campaignRow.channel);
  assert.ok(cohort, "email cohort missing from /api/admin/growth");
  assert.equal(cohort.size, 1);
  assert.equal(cohort.activated, 1);
  assert.equal(cohort.activationRate, 100);
  assert.deepEqual(errors, []);
  if (out) await adminPage.screenshot({ path: join(out, "growth-e2e.png"), fullPage: true });
  console.log(JSON.stringify({
    ok: true,
    campaign,
    campaignRow,
    signups: report.metrics.signups,
    registeredAfterCore: report.metrics.registeredAfterCore,
    activatedUsers: report.metrics.activatedUsers,
    cohort: { channel: cohort.channel, method: cohort.method, size: cohort.size, activated: cohort.activated },
  }, null, 2));
} finally {
  await browser.close();
}
