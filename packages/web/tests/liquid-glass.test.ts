import assert from "node:assert/strict";
import test from "node:test";
import { buildLiquidGlassPrompt } from "../content/effects/liquid-glass-button/prompt";
import { liquidGlassButtonSpec } from "../content/effects/liquid-glass-button/spec";
import { defaultParams, STACKS, VARIANTS } from "../content/effects/types";

const params = defaultParams(liquidGlassButtonSpec);

function prompt(
  stack: (typeof STACKS)[number],
  variant: (typeof VARIANTS)[number],
  lang: "zh" | "en",
  existingSource = "",
) {
  return buildLiquidGlassPrompt({
    params,
    stack,
    variant,
    lang,
    existingSource,
  });
}

test("glass prompt keeps the single capsule, translucency and spring values", () => {
  for (const stack of STACKS) {
    for (const variant of VARIANTS) {
      for (const lang of ["zh", "en"] as const) {
        const text = prompt(stack, variant, lang);
        assert.match(
          text,
          /backdrop-filter: blur\(10px\) saturate\(1\.8\) brightness\(1\.03\)/,
          `${stack}/${variant}/${lang}`,
        );
        assert.match(text, /blur\(10px\)/);
        assert.match(text, /scaleX = 1 \+ 0\.05p/);
        assert.match(text, /scaleY = 1 - 0\.14p/);
        assert.match(text, /scaleX = 1 \+ 0\.05p[^]{0,120}scaleY = 1 - 0\.14p/);
        assert.equal(text.includes("${"), false, `${stack}/${variant}/${lang}`);
        assert.equal(/thickness|lg-edge|#3DDC84/i.test(text), false, `${stack}/${variant}/${lang} thickness/edge remains`);
        assert.equal(/厚度|厚边/.test(text), false, `${stack}/${variant}/${lang} thickness copy remains`);
      }
    }
  }
  for (const variant of ["full", "compact"] as const) {
    assert.match(
      prompt("react", variant, "en"),
      /LiquidGlassButton/,
      variant,
    );
  }
  assert.match(prompt("vanilla", "full", "en"), /liquid-glass-button\.js/);
  assert.match(prompt("react", "full", "en"), /single clean capsule/i);
  assert.match(prompt("react", "full", "zh"), /单层胶囊/);
  assert.match(prompt("react", "full", "en"), /304px × 68px/);
});

test("glass defaults describe a low-blur, low-tint single-layer material", () => {
  assert.equal(liquidGlassButtonSpec.params.find((p) => p.key === "blur")?.default, 10);
  assert.equal(
    liquidGlassButtonSpec.params.find((p) => p.key === "tint")?.default,
    0.13,
  );
  assert.equal(
    liquidGlassButtonSpec.params.find((p) => p.key === "bounce")?.default,
    0.6,
  );
  assert.equal(
    liquidGlassButtonSpec.params.find((p) => p.key === "highlight")?.default,
    true,
  );
  assert.equal(
    liquidGlassButtonSpec.params.some((p) => p.key === "thickness"),
    false,
    "glass thickness parameter must stay removed",
  );
  assert.equal(
    Object.hasOwn(liquidGlassButtonSpec.previewParams ?? {}, "thickness"),
    false,
  );
  assert.deepEqual(
    liquidGlassButtonSpec.params.map((p) => p.key),
    ["blur", "tint", "bounce", "highlight"],
  );
  assert.equal(liquidGlassButtonSpec.checklist.zh.length, 7);
  assert.equal(liquidGlassButtonSpec.checklist.en.length, 7);
});

test("glass acceptance list is embedded in the full prompt", () => {
  for (const lang of ["zh", "en"] as const) {
    const text = prompt("react", "full", lang);
    for (const item of liquidGlassButtonSpec.checklist[lang]) {
      assert.ok(text.includes(item), `${lang}: ${item}`);
    }
  }
});

test("glass prompt turns the pointer sheen off when highlight is false", () => {
  const offParams = { ...params, highlight: false };
  for (const stack of ["react", "vanilla", "gsap", "vue"] as const) {
    for (const variant of ["full", "compact"] as const) {
      for (const lang of ["zh", "en"] as const) {
        const text = buildLiquidGlassPrompt({
          params: offParams,
          stack,
          variant,
          lang,
        });
        const tag = `${stack}/${variant}/${lang}`;
        assert.equal(/thickness|厚度|厚边/.test(text), false, tag);
        if (lang === "en") {
          assert.match(text, /Sheen: disabled for this variant|Pointer sheen is off/, tag);
          assert.equal(/Sheen: `radial-gradient|Pointer sheen through CSS vars/.test(text), false, tag);
          assert.equal(/sheen follows the touch point|updates `--mx` \/ `--my` and the sheen/.test(text), false, tag);
        } else {
          assert.match(text, /指针高光：当前变体关闭|关闭指针高光/, tag);
          assert.equal(/指针高光走 CSS 变量|指针在按钮内移动时更新/.test(text), false, tag);
        }
      }
    }
  }
  assert.match(prompt("react", "full", "en"), /Sheen: `radial-gradient/);
});

test("glass retrofit without source asks for the component", () => {
  assert.match(
    prompt("react", "retrofit", "zh"),
    /先向我索取完整组件/,
  );
  const source = "export function ExistingButton() { return null; }";
  const retrofit = prompt("react", "retrofit", "en", source);
  assert.ok(retrofit.includes(source));
  assert.equal(prompt("react", "full", "en", source).includes(source), false);
});

test("glass spec and demo only keep the aurora backdrop", async () => {
  const fs = await import("node:fs/promises");
  const demo = await fs.readFile(
    new URL("../components/effects/LiquidGlassButtonDemo.tsx", import.meta.url),
    "utf8",
  );
  assert.equal(demo.includes("GlassPatterns"), false);
  assert.equal(demo.includes("data-pattern-option"), false);
  assert.equal(demo.includes("data-active-pattern=\"aurora\""), true);
  assert.equal(demo.includes("medallion"), false);
  assert.equal(demo.includes("thickness"), false);
  const component = await fs.readFile(
    new URL("../components/effects/LiquidGlassButton.tsx", import.meta.url),
    "utf8",
  );
  assert.equal(component.includes("thickness"), false);
  assert.equal(component.includes("lg-edge"), false);
  assert.equal(component.includes("#3DDC84"), false);
  await assert.rejects(
    fs.access(new URL("../components/effects/GlassPatterns.tsx", import.meta.url)),
  );
});
