import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  CommunityApiError,
  COVER_KEYS,
  errorMessageKey,
  newSubmissionKey,
  REMIX_LICENSE,
  RESERVED_LICENSE,
} from "../lib/community";
import { dict } from "../lib/i18n";
import { isTrackablePath, normalizeTrackedPath } from "../lib/page-analytics";

function flatten(value: unknown, prefix = ""): Array<[string, string]> {
  if (typeof value === "string") return [[prefix, value]];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    flatten(child, prefix ? `${prefix}.${key}` : key),
  );
}

test("M2 dictionaries keep the same keys in Chinese and English without banned copy", () => {
  const zh = flatten(dict.zh.community);
  const en = flatten(dict.en.community);
  assert.ok(zh.length > 100);
  assert.deepEqual(zh.map(([key]) => key).sort(), en.map(([key]) => key).sort());
  for (const [key, value] of zh) {
    assert.ok(value.trim().length > 0, `empty zh value: ${key}`);
    assert.equal(value.includes("——"), false, `em dash in ${key}`);
    assert.equal(
      /不是[^。！？]{1,30}而是|文件契约|同源生成|参数源|待回归验证|已真实回归/.test(value),
      false,
      `banned phrase in ${key}`,
    );
  }
  for (const [key, value] of en) {
    assert.ok(value.trim().length > 0, `empty en value: ${key}`);
    assert.equal(/\b(cancelled|colour|centre|neighbour|labelled|travelling)\b/i.test(value), false, key);
    assert.equal(value.includes(" — "), false, `spaced em dash in ${key}`);
  }
  assert.match(dict.zh.community.licenseRemix, /改编/);
  assert.match(dict.en.community.licenseReserved, /All rights reserved/i);
});

test("community error mapping covers permission, revision and moderation codes", () => {
  const error = (status: number, code: string) =>
    new CommunityApiError(status, code);
  assert.equal(errorMessageKey(error(401, "UNAUTHENTICATED")), "errorAuth");
  assert.equal(errorMessageKey(error(403, "REMIX_NOT_ALLOWED")), "errorRemixNotAllowed");
  assert.equal(errorMessageKey(error(403, "SHARING_DISABLED")), "errorSharingDisabled");
  assert.equal(errorMessageKey(error(409, "HANDLE_TAKEN")), "errorHandleTaken");
  assert.equal(errorMessageKey(error(409, "NON_PUBLIC_ENTRIES")), "errorNonPublicEntries");
  assert.equal(errorMessageKey(error(409, "CHANGE_NOTE_REQUIRED")), "errorChangeNote");
  assert.equal(errorMessageKey(error(409, "MODERATION_BLOCKED")), "errorModeration");
  assert.equal(errorMessageKey(error(409, "REVISION_CONFLICT")), "errorConflict");
  assert.equal(errorMessageKey(error(404, "WORK_UNAVAILABLE")), "errorUnavailable");
  assert.equal(errorMessageKey(new Error("offline")), "errorNetwork");
  const body = { message: "REMIX_NOT_ALLOWED", issues: [] };
  assert.equal(new CommunityApiError(403, "REMIX_NOT_ALLOWED", body).data.message, "REMIX_NOT_ALLOWED");
});

test("share pages are excluded from page analytics and keep tokens out of addresses", () => {
  assert.equal(isTrackablePath("/s"), false);
  assert.equal(isTrackablePath("/s/anything"), false);
  assert.equal(isTrackablePath("/me/profile"), false);
  assert.equal(isTrackablePath("/p/pre_abc"), true);
  assert.equal(isTrackablePath("/u/alice"), true);
  assert.equal(normalizeTrackedPath("/s"), null);
  const source = readFileSync(
    new URL("../components/community/SharedWorkPage.tsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /sessionStorage/);
  assert.match(source, /window\.location\.hash/);
  assert.match(source, /history\.replaceState/);
  assert.equal(source.includes("localStorage"), false);
  const analytics = readFileSync(
    new URL("../components/analytics/Analytics.tsx", import.meta.url),
    "utf8",
  );
  assert.match(analytics, /pathname === "\/s"/);
  const privacy = readFileSync(
    new URL("../app/(site)/privacy/PrivacyView.tsx", import.meta.url),
    "utf8",
  );
  assert.match(privacy, /SHA-256/);
  assert.match(privacy, /公开主页、分享、改编与治理/);
  assert.match(privacy, /Public profiles, sharing, remixes, and moderation/);
  assert.match(privacy, /尚未最终确定/);
  assert.match(privacy, /not final/);
});

test("community constants and retry keys keep the agreed license and cover vocabulary", () => {
  assert.deepEqual([...COVER_KEYS], ["none", "aurora", "dune", "grid", "ink"]);
  assert.equal(REMIX_LICENSE, "fc-remix-attribution");
  assert.equal(RESERVED_LICENSE, "all-rights-reserved");
  const a = newSubmissionKey();
  const b = newSubmissionKey();
  assert.notEqual(a, b);
  assert.ok(a.length >= 16);
});
