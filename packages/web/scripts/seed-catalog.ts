import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";

import { livePromptModules } from "../content/effects/prompt-modules";
import { guides } from "../content/effects/guides";
import { searchTerms } from "../content/effects/search-terms";
import { presetOverrides } from "../content/effects/presets";
import { effectCopy } from "../content/seo";
import { parseReviews, rateEffect } from "../../api/src/catalog/ratings";
import { publicInstalledOfficialContent } from "../content/effects/official-visibility";

async function main() {
  const source = readFileSync(
    new URL("../../../docs/effects/effect-product-review.md", import.meta.url),
    "utf8",
  );
  const reviews = parseReviews(source);
  const args = process.argv.slice(2);
  const seed = livePromptModules.map(({ spec }, i) => {
    const r = reviews.find((r) => r.slug === spec.slug);
    if (!r?.rating) throw Error("Missing rating: " + spec.slug);
    rateEffect(r.rating.scores);
    return {
      slug: spec.slug,
      builtin: true,
      number: r.number,
      status: "live",
      rating: JSON.stringify(r.rating),
      ratingRev: 1,
      firstLive: new Date(i + 1),
      published: JSON.stringify({
        spec,
        guide: guides[spec.slug],
        presets: presetOverrides[spec.slug],
        search: searchTerms[spec.slug],
        seo: effectCopy[spec.slug],
        templates: {},
        packageId: null,
      }),
    };
  });
  if (reviews.length !== seed.length) throw Error("Catalog and review counts differ");
  const retired = source
    .split("## 历史评分")[1]
    .split("\n")
    .filter((s) => /^\| \d+ \|/.test(s))
    .map((line) => {
      const [, n, name, score, action, note] = line.split("|").map((v) => v.trim());
      return {
        number: Number(n),
        slug: "retired-" + n,
        status: "retired",
        builtin: true,
        published: JSON.stringify({ name, score, action, note }),
      };
    });
  const nativeSlugs = new Set(seed.map((item) => item.slug));
  // Newly reviewed official packages come from the committed build snapshot.
  // Allocate after every historical record, including retired numbers, so the
  // original 201 live entries and 11 retired archives keep their identifiers.
  const usedNumbers = new Set([...seed, ...retired].map((item) => item.number));
  let nextNumber = Math.max(...usedNumbers) + 1;
  const installed = publicInstalledOfficialContent
    .filter(({ spec }) => !nativeSlugs.has(spec.slug))
    .map((content) => {
      while (usedNumbers.has(nextNumber)) nextNumber += 1;
      const number = nextNumber;
      usedNumbers.add(number);
      nextNumber += 1;
      return {
        slug: content.spec.slug,
        builtin: true,
        number,
        status: "live",
        firstLive: new Date(number),
        published: JSON.stringify(content),
      };
    });
  const lines = source.split("\n");
  const history = seed.map((r) => {
    const comparison = lines.find((line) =>
      line.includes("](effect-product-review.html#r" + String(r.number).padStart(3, "0") + ")"),
    );
    const parts = comparison?.split("|").map((s) => s.trim());
    const previous = parts ? { from: parts[2], to: parts[3], note: parts[5] } : null;
    return {
      slug: r.slug,
      actor: "V2",
      action: "rating-seed",
      payload: JSON.stringify({ next: JSON.parse(r.rating), previous }),
    };
  });
  const data = {
    items: [...seed, ...installed, ...retired],
    history,
    featured: [
      "magnetic-button",
      "spotlight-card",
      "staggered-text",
      "liquid-glass-button",
      "digit-roller",
      "dock-magnification",
      "scroll-parallax",
      "like-burst",
    ],
  };
  const out = args.find((s) => s.startsWith("--export="))?.slice(9);
  if (out) {
    writeFileSync(out, JSON.stringify(data), { flag: "wx" });
    return;
  }
  const file = args.find((s) => s.startsWith("--db="))?.slice(5);
  if (!file) throw Error("Pass --db=<existing SQLite file> or --export=<new JSON file>");
  const { init } = createRequire(import.meta.url)("../../api/scripts/init-catalog.cjs");
  await init(file, data);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
