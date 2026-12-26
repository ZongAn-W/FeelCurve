import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import { effectModules } from "../content/effects/registry";
import { defaultParams } from "../content/effects/types";
import { dict } from "../lib/i18n";

const WEB_ROOT = process.cwd();

const UK_SPELLING_RE =
  /\b(cancelled|cancelling|colour|colours|centre|centred|neighbour|neighbours|neighbouring|labelled|travelling|recognisable|towards)\b/i;

const BANNED_ZH_RE =
  /不是.{1,20}而是|文件契约|同源生成|参数源|待回归验证|已真实回归|拿走这个手感/;

const BANNED_EN_RE =
  /\b(from one spec|one params source|single-source prompt|tuned link|acceptance list|file contract|retreats it|exercise that branch|ink-black aurora)\b/i;

const BANNED_SOURCE_RE =
  /不是.{1,20}而是|文件契约|同源生成|参数源|待回归验证|已真实回归|ZÜRICH|SIGNAL LOST|from one spec|one params source|tuned link/;

function collectStrings(value: unknown, prefix = ""): Array<{ key: string; text: string }> {
  if (typeof value === "string") {
    return [{ key: prefix, text: value }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      collectStrings(item, `${prefix}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      collectStrings(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [];
}

function stripInlineCode(text: string): string {
  return text.replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ");
}

async function listTsFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listTsFiles(fullPath)));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

test("i18n dictionary follows Chinese and English copywriting rules", () => {
  assert.equal(dict.zh.detail.statsTokens, "tokens");
  assert.equal(dict.en.detail.statsTokens, "tokens");

  for (const { key, text } of collectStrings(dict.zh, "dict.zh")) {
    assert.ok(
      !BANNED_ZH_RE.test(text),
      `${key} contains banned Chinese phrasing: ${JSON.stringify(text)}`,
    );
    assert.ok(
      !text.includes("——"),
      `${key} contains long dash "——": ${JSON.stringify(text)}`,
    );
  }

  for (const { key, text } of collectStrings(dict.en, "dict.en")) {
    assert.ok(
      !UK_SPELLING_RE.test(text),
      `${key} contains UK spelling: ${JSON.stringify(text)}`,
    );
    assert.ok(
      !BANNED_EN_RE.test(text),
      `${key} contains banned English phrasing: ${JSON.stringify(text)}`,
    );
    assert.ok(
      !text.includes("—"),
      `${key} contains em-dash "—": ${JSON.stringify(text)}`,
    );
  }
});

test("effect specs and generated English prompts use US spelling and approved copy", () => {
  for (const module of effectModules) {
    const { spec } = module;
    const params = defaultParams(spec);

    const zhFields: Array<{ key: string; text: string }> = [
      { key: `${spec.slug}.name.zh`, text: spec.name.zh },
      { key: `${spec.slug}.tagline.zh`, text: spec.tagline.zh },
      { key: `${spec.slug}.description.zh`, text: spec.description.zh },
      ...spec.checklist.zh.map((text, index) => ({
        key: `${spec.slug}.checklist.zh[${index}]`,
        text,
      })),
      ...(spec.verified.note
        ? [{ key: `${spec.slug}.verified.note.zh`, text: spec.verified.note.zh }]
        : []),
    ];

    for (const { key, text } of zhFields) {
      assert.ok(
        !BANNED_ZH_RE.test(text),
        `${key} contains banned Chinese phrasing: ${JSON.stringify(text)}`,
      );
    }

    const enFields: Array<{ key: string; text: string }> = [
      { key: `${spec.slug}.name.en`, text: spec.name.en },
      { key: `${spec.slug}.tagline.en`, text: spec.tagline.en },
      { key: `${spec.slug}.description.en`, text: spec.description.en },
      ...spec.checklist.en.map((text, index) => ({
        key: `${spec.slug}.checklist.en[${index}]`,
        text,
      })),
      ...(spec.verified.note
        ? [{ key: `${spec.slug}.verified.note.en`, text: spec.verified.note.en }]
        : []),
      ...spec.params.map((param) => ({
        key: `${spec.slug}.params.${param.key}.label.en`,
        text: param.label.en,
      })),
      ...Object.entries(spec.stacks).flatMap(([stack, stackSpec]) => [
        { key: `${spec.slug}.stacks.${stack}.context.en`, text: stackSpec.context.en },
        { key: `${spec.slug}.stacks.${stack}.depsNote.en`, text: stackSpec.depsNote.en },
        ...stackSpec.notes.en.map((text, index) => ({
          key: `${spec.slug}.stacks.${stack}.notes.en[${index}]`,
          text,
        })),
      ]),
    ];

    for (const { key, text } of enFields) {
      const prose = stripInlineCode(text);
      assert.ok(
        !UK_SPELLING_RE.test(prose),
        `${key} contains UK spelling: ${JSON.stringify(text)}`,
      );
      assert.ok(
        !BANNED_EN_RE.test(prose),
        `${key} contains banned English phrasing: ${JSON.stringify(text)}`,
      );
    }

    assert.ok(
      !spec.tagline.en.includes("—"),
      `${spec.slug}.tagline.en contains em-dash`,
    );
    assert.ok(
      !spec.description.en.includes("—"),
      `${spec.slug}.description.en contains em-dash`,
    );

    for (const stack of ["react", "auto"] as const) {
      for (const variant of ["full", "compact"] as const) {
        const prompt = module.buildPrompt({
          params,
          stack,
          variant,
          lang: "en",
        });
        const prose = stripInlineCode(prompt);
        const ukMatch = prose.match(UK_SPELLING_RE);
        assert.equal(
          ukMatch,
          null,
          `${spec.slug}/${stack}/${variant}/en prompt contains UK spelling "${ukMatch?.[0]}"`,
        );
        const bannedMatch = prose.match(BANNED_EN_RE);
        assert.equal(
          bannedMatch,
          null,
          `${spec.slug}/${stack}/${variant}/en prompt contains banned phrasing "${bannedMatch?.[0]}"`,
        );
      }
    }
  }
});

test("UI, route, and content source files avoid banned copy and UI long dashes", async () => {
  const allDirs = ["app", "components", "lib", "content"];
  const uiDirs = new Set(["app", "components", "lib"]);

  for (const dir of allDirs) {
    const files = await listTsFiles(path.join(WEB_ROOT, dir));
    for (const file of files) {
      const content = await readFile(file, "utf8");
      const rel = path.relative(WEB_ROOT, file);

      const bannedMatch = content.match(BANNED_SOURCE_RE);
      assert.equal(
        bannedMatch,
        null,
        `${rel} contains banned copy "${bannedMatch?.[0]}"`,
      );

      if (uiDirs.has(dir)) {
        assert.ok(
          !content.includes("——"),
          `${rel} contains long dash "——" in UI source`,
        );
      }
    }
  }
});

test("standalone privacy, 404, and error routes stay bilingual", async () => {
  const providerViews = [
    "app/(swiss)/privacy/PrivacyView.tsx",
    "app/(classic)/classic/privacy/PrivacyView.tsx",
    "app/(swiss)/NotFoundView.tsx",
    "app/(classic)/classic/NotFoundView.tsx",
  ];
  for (const rel of providerViews) {
    const content = await readFile(path.join(WEB_ROOT, rel), "utf8");
    assert.match(content, /useLocale/, `${rel} must read active locale`);
  }

  const standaloneViews = [
    "app/GlobalNotFoundView.tsx",
    "app/global-error.tsx",
  ];
  for (const rel of standaloneViews) {
    const content = await readFile(path.join(WEB_ROOT, rel), "utf8");
    assert.match(
      content,
      /LOCALE_STORAGE_KEY/,
      `${rel} must read LOCALE_STORAGE_KEY from localStorage`,
    );
  }
});
