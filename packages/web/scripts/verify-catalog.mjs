// Requires a freshly seeded, disposable local API. It publishes and then hides the example.
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import { unzipSync, zipSync, strToU8 } from "fflate";
import { writeFileSync } from "node:fs";
const base = process.env.VERIFY_BASE,
  api = process.env.VERIFY_API,
  dir = process.env.VERIFY_CATALOG_TEMP;
for (const url of [base, api]) assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.ok(dir && process.env.VERIFY_DISPOSABLE === "1");
const creds = JSON.parse(readFileSync(join(dir, "account.json"), "utf8"));
const executablePath =
  process.env.CHROME_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const browser = await puppeteer.launch({ headless: true, executablePath });
const context = await browser.createBrowserContext({
  downloadBehavior: { policy: "allow", downloadPath: join(dir, ".") },
});
const page = await context.newPage();
page.setDefaultTimeout(25000);
const errors = [];
page.on("pageerror", (e) => {
  console.error(e.message);
  errors.push(e.message);
});
page.on("console", (msg) => {
  if (msg.type() === "error") console.error(msg.text().slice(0, 220));
});
page.on("response", (r) => {
  if (!r.ok() && r.status() >= 400) console.log(r.status(), r.url().split("?")[0]);
});
page.on("dialog", (d) => d.accept());
const shot = (name) => page.screenshot({ path: join(dir, name + ".png") });
const click = async (label) => {
  const target = await page.waitForFunction(
    (s) =>
      Array.from(document.querySelectorAll("button")).find((n) => n.textContent.trim() === s && !n.disabled),
    {},
    label,
  );
  await target.asElement().click();
};
const app = async (path) => {
  await page.goto(base + path, { waitUntil: "domcontentloaded" });
};
const slug = process.env.VERIFY_SLUG ?? "sliding-switch";
const fetchApi = (path, body, method = "POST") =>
  page.evaluate(
    async (url, body, method) => {
      const res = await fetch(url, {
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        method: body ? method : "GET",
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await res.text();
      if (!res.ok) throw Error(res.status + " " + text.slice(0, 200));
      return res.headers.get("content-type").includes("json") ? JSON.parse(text) : text;
    },
    api + "/api/admin/" + path,
    body,
    method,
  );
async function preview(name) {
  const el = await page.waitForSelector("iframe[title='" + slug + "']");
  const frame = await el.contentFrame();
  await frame.waitForSelector('[role="switch"]', { visible: true });
  assert.equal(
    await frame.evaluate(() => {
      try {
        void window.parent.document;
        return false;
      } catch {
        return true;
      }
    }),
    true,
  );
  const rect = await el.boundingBox();
  await shot(name + "-before");
  await frame.click('[role="switch"]');
  await frame.waitForSelector('[aria-checked="true"]');
  await shot(name + "-motion");
  await frame.waitForFunction(() => document.getAnimations().length === 0);
  await shot(name + "-after");
  console.log("Played", name, rect.width, rect.height);
}
try {
  await page.setViewport({ width: 1440, height: 920 });
  await app("/admin/catalog");
  await page.waitForSelector("#auth-email");
  await page.type("#auth-email", creds.email);
  await page.type("#auth-password", creds.password);
  await page.click('form button[type="submit"]');
  await page.waitForSelector(".cm-name");
  await shot("manager");
  console.log("Admin authenticated", page.url());
  const data = await fetchApi("catalog");
  await app("/admin/recommendations");
  await click("按评级预排");
  await page.waitForFunction(() => document.body.innerText.includes("已按评级预排"));
  assert.equal(
    await page.$eval(".fc-reco-no", (el) => el.parentElement.innerText.includes("磁吸按钮")),
    true,
  );
  await app("/admin/catalog");
  await page.waitForSelector(".cm-name");
  await click("评级文档");
  await click("导出全部");
  const ratingsPath = join(dir, "feelcurve-ratings.md");
  for (let i = 0; i < 120 && !existsSync(ratingsPath); i++)
    await new Promise((resolve) => setTimeout(resolve, 125));
  assert.match(readFileSync(ratingsPath, "utf8"), /\| 001 \| magnetic-button \|/);
  await (await page.$('input[accept*=".md"]')).uploadFile(ratingsPath);
  await page.waitForFunction(() => document.body.innerText.includes("0 项变更"));
  console.log("Rating order and Markdown round trip passed");
  assert.equal(data.retired.length, 11);
  const found = data.items.find((r) => r.slug === slug);
  if (!found) {
    await click("＋ 上传动效");
    await click("下载示例包");
    const filename = join(dir, "sliding-switch.zip");
    for (let i = 0; i < 120 && !existsSync(filename); i++)
      await new Promise((resolve) => setTimeout(resolve, 125));
    assert.ok(existsSync(filename));
    await (await page.$('input[accept=".zip"]')).uploadFile(filename);
    await page.waitForSelector(".cm-preview iframe", { timeout: 60000 });
    assert.equal((await fetch(base + "/effects/" + slug)).status, 404);
  } else {
    await app("/admin/catalog/" + slug);
    await page.waitForSelector(".cm-preview iframe");
  }
  await preview("editor");
  if (!found || found.status !== "live") {
    await click("发布");
    await page.waitForFunction(() => document.body.innerText.includes("线上版本"));
  }
  console.log("Live");
  const original = await fetchApi("catalog/" + slug);
  assert.equal(original.status, "live");
  const text = await fetchApi("ratings/export", { slugs: [slug] });
  const md = text
    .split("\n")
    .map((s) => {
      if (!s.includes("| " + slug + " |")) return s;
      const c = s.split("|");
      for (let i = 7; i <= 12; i++) c[i] = " 5 ";
      c[14] = " 设置 ";
      c[15] = " 动画清晰 ";
      c[16] = " Clear feedback ";
      return c.join("|");
    })
    .join("\n");
  const diff = await fetchApi("ratings/import", { markdown: md });
  assert.equal(diff.changes[0].after.total, 100);
  const batch = await fetchApi("ratings/import", { markdown: md, confirm: diff.token });
  assert.equal((await fetchApi("catalog/" + slug)).result.grade, "S");
  await fetchApi("ratings/undo/" + batch.batch, {});
  assert.equal((await fetchApi("catalog/" + slug)).rating, null);
  console.log("MD import, score, undo");
  await app("/effects?q=" + slug);
  await preview("card");
  await app("/effects/" + slug + "?distance=60");
  await preview("detail");
  const prompt = await (await fetch(base + "/effects/" + slug + "/prompt.md?distance=60")).text();
  assert.ok(prompt.includes("60px"), prompt.slice(0, 80));
  const catalog = await (await fetch(base + "/catalog.json")).json();
  assert.ok(catalog.effects.find((r) => r.slug === slug));
  assert.ok((await (await fetch(base + "/sitemap.xml")).text()).includes("/effects/" + slug));
  const edited = structuredClone(original.content);
  edited.templates["zh.all.all"] = "FC_TEST {{param.distance}} {{original}}";
  const save = await fetchApi("catalog", { revision: original.revision, content: edited, slug }, "PUT");
  const update = async (row, action, version) =>
    fetchApi("catalog/versions", { items: [{ slug, revision: row.revision }], action, version });
  await update(save, "publish");
  assert.ok(
    (await (await fetch(base + "/effects/" + slug + "/prompt.md?distance=60")).text()).startsWith(
      "FC_TEST 60",
    ),
  );
  const current = () => fetchApi("catalog/" + slug);
  await update(await current(), "rollback", original.history.find((h) => h.action === "publish").id);
  await update(await current(), "publish");
  assert.equal(await (await fetch(base + "/effects/" + slug + "/prompt.md?distance=60")).text(), prompt);
  // Verify the new item can occupy a home slot without affecting the recommended order.
  const home = await fetchApi("featured");
  const recommendations = await fetchApi("recommendations");
  const placed = await fetchApi(
    "featured",
    { order: [slug, ...home.order.slice(1)], revision: home.revision },
    "PUT",
  );
  await app("/");
  await preview("homepage");
  await fetchApi("featured", { order: home.order, revision: placed.revision }, "PUT");
  assert.deepEqual(await fetchApi("recommendations"), recommendations);
  // Replace a built-in component using its existing slug, then restore its initial version.
  const originalSlug = "spring-checkbox";
  const files = unzipSync(readFileSync(join(dir, "sliding-switch.zip")));
  files["manifest.json"] = strToU8(JSON.stringify({ slug: originalSlug }));
  files["Demo.tsx"] = strToU8(
    'import Switch from "./Component"; export default function Demo(props){return <Switch {...props} params={{distance:42,duration:360}}/>}',
  );
  writeFileSync(join(dir, "replacement.zip"), zipSync(files));
  await app("/admin/catalog/" + originalSlug);
  await page.waitForSelector(".cm-preview");
  await click("评级");
  await shot("rating");
  await click("源码");
  await (await page.$('input[accept=".zip"]')).uploadFile(join(dir, "replacement.zip"));
  await page.waitForSelector(".cm-preview iframe");
  await click("发布");
  await page.waitForFunction(() => document.querySelector(".cm-notice")?.innerText.includes("操作完成"));
  const replaced = await fetchApi("catalog/" + originalSlug);
  assert.ok(replaced.content.packageId);
  await app("/effects/" + originalSlug);
  await page.waitForSelector('iframe[title="spring-checkbox"]');
  const snap = replaced.history.find((h) => h.action === "original");
  await fetchApi("catalog/versions", {
    action: "rollback",
    items: [{ slug: originalSlug, revision: replaced.revision }],
    version: snap.id,
  });
  await fetchApi("catalog/versions", {
    action: "publish",
    items: [{ slug: originalSlug, revision: replaced.revision + 1 }],
  });
  assert.equal((await fetchApi("catalog/" + originalSlug)).content.packageId, null);
  await app("/effects/" + originalSlug);
  await page.waitForSelector("[data-effect-preview='spring-checkbox']");
  assert.equal(await page.$('iframe[title="spring-checkbox"]'), null);
  console.log("Featured placement, replacement and restoration passed");
  await update(await current(), "hide");
  assert.equal((await fetch(base + "/effects/" + slug)).status, 404);
  assert.equal((await fetch(base + "/effects/" + slug + "/prompt.md")).status, 404);
  console.log("Prompt, rollback, sitemap and hide passed");
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await app("/admin/catalog");
  await page.waitForSelector(".cm-name");
  await shot("mobile");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.click(
    ".fc-topbar-right button[aria-label*=English], .fc-topbar-right button[title*=English], .fc-topbar-right button:nth-child(3)",
  );
  await page.waitForFunction(() => document.body.innerText.includes("Effect manager"));
  await page.click(".fc-topbar-right button:nth-child(2)");
  await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
  await shot("mobile-en");
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(
    "Page",
    page.url(),
    await page.evaluate(
      () => document.querySelector(".cm-notice")?.textContent ?? document.body.innerText.slice(0, 180),
    ),
  );
  await shot("failure");
  throw e;
} finally {
  await browser.close();
}
