import assert from "node:assert/strict";
import test from "node:test";
import { promptModules } from "../content/effects/prompt-modules";
import { defaultParams, type Params } from "../content/effects/types";

function moduleFor(slug: string) {
  const module = promptModules.find(({ spec }) => spec.slug === slug);
  assert.ok(module, `missing effect: ${slug}`);
  return module;
}

function promptFor(slug: string, patch: Params) {
  const module = moduleFor(slug);
  return module.buildPrompt({
    params: { ...defaultParams(module.spec), ...patch },
    stack: "auto",
    variant: "full",
    lang: "en",
  });
}

test("overlay and navigation effects expose their new behavior parameters", () => {
  const toast = moduleFor("toast-exit").spec.params.find((p) => p.key === "closeGaps");
  assert.equal(toast?.kind, "boolean");
  assert.equal(toast?.default, false);

  const nav = moduleFor("nav-indicator").spec.params.find((p) => p.key === "elastic");
  assert.equal(nav?.kind, "boolean");
  assert.equal(nav?.default, false);
});

test("toast prompts describe fixed slots by default and compaction when closeGaps is on", () => {
  const fixed = promptFor("toast-exit", { closeGaps: false });
  assert.match(fixed, /closeGaps is OFF: slots stay fixed/);
  assert.match(fixed, /Hover and (?:keyboard )?focus pause the hold/);

  const compact = promptFor("toast-exit", { closeGaps: true });
  assert.match(compact, /closeGaps is ON: slot = array index/);
  assert.match(compact, /180ms transform/);
  assert.match(compact, /never move the exiting toast/);
});

test("nav prompts keep the CSS path by default and describe elastic retargeting", () => {
  const standard = promptFor("nav-indicator", { elastic: false });
  assert.match(standard, /left and width transition/);
  assert.match(standard, /no spring, no keyframes/);

  const elastic = promptFor("nav-indicator", { elastic: true });
  assert.match(elastic, /requestAnimationFrame|rAF/);
  assert.match(elastic, /12px/);
  assert.match(elastic, /current visual rect/);
  assert.match(elastic, /60%/);
  assert.match(elastic, /document\.fonts\.ready/);
});

test("theme reveal prompts cancel stale updates and fallback fades on rapid clicks", () => {
  const prompt = promptFor("theme-reveal", {});
  assert.match(prompt, /sequence guard/);
  assert.match(prompt, /fallback fade/);
  assert.match(prompt, /older sequence|older|stale/);
});

test("new boolean parameters produce non-empty prompts for every stack, variant and language", () => {
  const cases = [
    ["toast-exit", { closeGaps: true }],
    ["nav-indicator", { elastic: true }],
    ["theme-reveal", { fade: true }],
  ] as const;
  for (const [slug, patch] of cases) {
    const module = moduleFor(slug);
    for (const stack of ["auto", "react", "vanilla", "vue", "gsap"] as const) {
      for (const variant of ["full", "compact", "retrofit"] as const) {
        for (const lang of ["en", "zh"] as const) {
          const prompt = module.buildPrompt({
            params: { ...defaultParams(module.spec), ...patch },
            stack,
            variant,
            lang,
          });
          assert.ok(prompt.length > 200, `${slug}/${stack}/${variant}/${lang}`);
        }
      }
    }
  }
});
