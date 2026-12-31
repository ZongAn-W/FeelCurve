import type { Locale } from "@/lib/i18n";
import { STAGGERED } from "./constants";
import {
  readBool,
  readNumber,
  type EffectSpec,
  type Params,
  type SpecRow,
} from "../types";

export { STAGGERED } from "./constants";

export const staggeredTextSpec: EffectSpec = {
  slug: "staggered-text",
  status: "live",
  category: "text",
  name: { zh: "文字逐字浮现", en: "Staggered Text" },
  tagline: {
    zh: "让一句话从模糊里一个字一个字浮出来",
    en: "A line that rises out of blur, unit by unit",
  },
  description: {
    zh: `把标题按「中文单字 / 英文单词」拆分，每个单元从下方 ${STAGGERED.defaults.rise}px、${STAGGERED.defaults.blur}px 模糊里浮现，按 ${STAGGERED.defaults.stagger}ms 的间隔依次入场。整段文字只占一次布局，入场结束后可开启文字波浪，点按暂停或继续。`,
    en: `Splits a heading into units (CJK characters, Latin words), then lifts each one out of a ${STAGGERED.defaults.rise}px offset and ${STAGGERED.defaults.blur}px blur, ${STAGGERED.defaults.stagger}ms apart. Enable a wave after the reveal. Tap to pause or resume.`,
  },
  tags: ["text", "stagger", "blur", "entrance"],
  params: [
    {
      kind: "number",
      key: "stagger",
      label: { zh: "逐字间隔", en: "Stagger" },
      unit: "ms",
      min: 10,
      max: 180,
      step: 5,
      default: STAGGERED.defaults.stagger,
    },
    {
      kind: "number",
      key: "duration",
      label: { zh: "单字时长", en: "Duration" },
      unit: "ms",
      min: 200,
      max: 1200,
      step: 20,
      default: STAGGERED.defaults.duration,
    },
    {
      kind: "number",
      key: "rise",
      label: { zh: "上浮距离", en: "Rise" },
      unit: "px",
      min: 0,
      max: 60,
      step: 2,
      default: STAGGERED.defaults.rise,
    },
    {
      kind: "number",
      key: "blur",
      label: { zh: "初始模糊", en: "Blur" },
      unit: "px",
      min: 0,
      max: 16,
      step: 1,
      default: STAGGERED.defaults.blur,
    },
    {
      kind: "boolean",
      key: "wordMode",
      label: { zh: "按词分词", en: "Word mode" },
      default: STAGGERED.defaults.wordMode,
    },
    {
      kind: "number",
      key: "maxDelayMs",
      label: { zh: "总延迟上限", en: "Delay cap" },
      unit: "ms",
      min: 0,
      max: 3000,
      step: 100,
      default: STAGGERED.defaults.maxDelayMs,
    },
    { kind: "boolean", key: "wave", label: { zh: "文字波浪", en: "Text wave" }, default: false },
    { kind: "number", key: "height", label: { zh: "波幅", en: "Wave height" }, unit: "px", min: 4, max: 24, step: 2, default: 12 },
    { kind: "number", key: "period", label: { zh: "波浪周期", en: "Wave period" }, unit: "ms", min: 1200, max: 12000, step: 200, default: 1800 },
  ],
  stacks: {
    react: {
      label: "React + Tailwind + Motion",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4 + Motion v14（`motion` 包）",
        en: "React 19 + TypeScript + Tailwind CSS v4 + Motion v14 (the `motion` package)",
      },
      files: ["components/effects/StaggeredText.tsx"],
      deps: ["motion@14"],
      depsNote: {
        zh: "项目已安装 `motion@14`，从 `motion/react` 引入。不要新增任何其他包。",
        en: "`motion@14` is already installed. Import from `motion/react`. Do not add any other package.",
      },
      notes: {
        zh: [
          '文件顶部加 `"use client"`。',
          "拆分规则：默认 CJK 按单字、拉丁文按单词；`wordMode` 开启时用 `Intl.Segmenter` 把中文切成词，拉丁文仍按词。用 grapheme 粒度保护组合字符、变体选择符和连写表情；缺少分词能力时保留完整文本片段。保留空白、换行与标点，空白字符静态渲染，不占动画序号。导出 `StaggeredText`，props 增加 `wordMode`、`maxDelayMs`。",
          "服务端与浏览器可能加载不同的分词数据：首屏使用确定的回退拆分，挂载后再升级到 `Intl.Segmenter`，避免水合警告。",
          "用 `motion.span` 的 `initial` / `animate` / `transition`，`ease` 用 `[0.22, 1, 0.36, 1]`。`delay = 可见单元序号 × 有效间隔 / 1000`；可见单元多于一个且 `maxDelayMs > 0` 时，有效间隔取 `min(stagger, maxDelayMs / (可见单元数 - 1))`。模糊在前 70% 单元时长内退完，位移与透明度走完整时长；`blur=0` 时不写 `filter`。",
          "reduced-motion 用 CSS 媒体查询把单元强制到最终状态（`.staggered-unit` + `!important`），不要用 JS 分支切换 DOM——否则 SSR 首帧会和客户端不一致；容器加 `aria-label`（完整文本），动画 span 加 `aria-hidden`。",
        ],
        en: [
          'Add `"use client"` at the top of the file.',
          'Split rules: CJK per character, Latin per word by default. With `wordMode`, use `Intl.Segmenter` to split Chinese into words while Latin still splits per word. Segment graphemes to protect combining marks, variation selectors and joined emoji; without segmentation support keep the complete text fragment. Preserve whitespace, line breaks and punctuation; render whitespace statically and keep it out of the animation index. Export `StaggeredText` with `wordMode` and `maxDelayMs` props.',
          "Server and browser segmentation data can differ: render a deterministic fallback first, then upgrade to `Intl.Segmenter` after mount to avoid hydration warnings.",
          "Animate `motion.span` units with `initial` / `animate` / `transition`, `ease: [0.22, 1, 0.36, 1]`. `delay = visible unit index × effective stagger / 1000`; with more than one visible unit and `maxDelayMs > 0`, effective stagger is `min(stagger, maxDelayMs / (visible units - 1))`. Fade blur out within the first 70% of the unit duration while y and opacity run for the full duration; omit `filter` entirely when `blur=0`.",
          "Handle reduced motion with a CSS media query that forces the units to their final state (an `!important` override) instead of a JS branch — it keeps server and client markup identical. Put `aria-label` (full text) on the container and `aria-hidden` on the animated spans.",
        ],
      },
    },
    vanilla: {
      label: "Vanilla HTML/CSS/JS",
      context: {
        zh: "原生 HTML/CSS/JS 项目（无框架、无构建步骤）",
        en: "plain HTML/CSS/JS project (no framework, no build step required)",
      },
      files: ["staggered-text.js", "staggered-text.css"],
      deps: [],
      depsNote: {
        zh: "无。不要引入任何第三方包、框架或构建步骤。",
        en: "none. Do not add any package, framework or build step.",
      },
      notes: {
        zh: [
          "`staggered-text.js` 导出 `staggeredText(element, options = {})`，返回 `{ destroy() }`；`staggered-text.css` 放 keyframes。按同一规则支持 `wordMode` 与 `maxDelayMs`，保留空白和标点，不可见字符不分配延迟。",
          "每个单元 span 上写 `--delay`（毫秒）与 `--duration`，CSS 用 `animation: rise var(--duration) ease both; animation-delay: calc(var(--delay) * 1ms);`。",
          "keyframes：从 opacity 0、translateY(var(--rise))、blur(var(--blur)) 到 opacity 1、translateY(0)、blur(0)；模糊在 70% 处归零。`blur=0` 时不写 filter。",
          "`prefers-reduced-motion: reduce` 用媒体查询关闭 animation，文字直接可见；`destroy()` 还原原始内容。",
        ],
        en: [
          "`staggered-text.js` exports `staggeredText(element, options = {})` returning `{ destroy() }`; keep the keyframes in `staggered-text.css`. Support `wordMode` and `maxDelayMs`, preserve whitespace and punctuation, and give invisible characters no delay.",
          "Write `--delay` (ms) and `--duration` on each unit span; CSS uses `animation: rise var(--duration) ease both; animation-delay: calc(var(--delay) * 1ms);`.",
          "Keyframes go from opacity 0 / translateY(var(--rise)) / blur(var(--blur)) to opacity 1 / translateY(0) / blur(0); blur reaches zero by 70%. Omit filter when `blur=0`.",
          "Disable the animation under `prefers-reduced-motion: reduce`; `destroy()` restores the original content.",
        ],
      },
    },
    gsap: {
      label: "React + GSAP 3",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4 + GSAP 3",
        en: "React 19 + TypeScript + Tailwind CSS v4 + GSAP 3",
      },
      files: ["components/effects/StaggeredText.tsx"],
      deps: ["gsap@3"],
      depsNote: {
        zh: "项目已安装 `gsap@3`，只从 `gsap` 引入。不要新增任何其他包。",
        en: "`gsap@3` is already installed. Import `gsap` only; do not add any other package.",
      },
      notes: {
        zh: [
          '文件顶部加 `"use client"`；用 `gsap.context()` 在 `useEffect` 里创建、在 cleanup 里 `revert()`。',
          `先按拆分规则把文字渲染成 span，再用 \`gsap.fromTo(spans, { opacity: 0, y: rise, filter: blur ? "blur(" + blur + "px)" : "none" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: duration / 1000, stagger: stagger / 1000, ease: "power3.out" })\`。`,
          "用 `gsap.matchMedia()` 判断 `prefers-reduced-motion`：不满足时直接 `gsap.set(spans, { opacity: 1, y: 0, filter: \"none\" })`，不要用 JS 分支改 DOM 结构（避免 SSR 水合不一致）。支持 `wordMode` 与 `maxDelayMs`；模糊用独立 tween 在前 70% 归零，位移与透明度走完整时长；`blur=0` 不写 filter。",
          "容器加 `aria-label`，动画 span 加 `aria-hidden`。",
        ],
        en: [
          'Add `"use client"`; create the animation inside `gsap.context()` in `useEffect` and call `revert()` in the cleanup.',
          `Render the units as spans first, then run \`gsap.fromTo(spans, { opacity: 0, y: rise, filter: blur ? "blur(" + blur + "px)" : "none" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: duration / 1000, stagger: stagger / 1000, ease: "power3.out" })\`.`,
          "Handle reduced motion with `gsap.matchMedia()`: when `prefers-reduced-motion: reduce`, `gsap.set(spans, { opacity: 1, y: 0, filter: \"none\" })` instead of animating — never branch the DOM structure, so SSR and client markup stay identical.",
          "Put `aria-label` on the container and `aria-hidden` on the animated spans.",
        ],
      },
    },
    vue: {
      label: "Vue 3 + Tailwind",
      context: {
        zh: "Vue 3 + TypeScript + Tailwind CSS v4（`<script setup>`）",
        en: "Vue 3 + TypeScript + Tailwind CSS v4 (`<script setup>`)",
      },
      files: ["components/effects/StaggeredText.vue"],
      deps: [],
      depsNote: {
        zh: "不新增。项目里已经有 Vue 3 和 Tailwind。",
        en: "none new. Vue 3 and Tailwind are already available in the project.",
      },
      notes: {
        zh: [
          "单文件组件，`<script setup lang=\"ts\">`，不要引入任何新依赖。",
          "用 `computed` 生成行 / 单元，支持 `wordMode` 与 `maxDelayMs`；保留空白和标点，不可见字符不占延迟序号。渲染 span 时写 `:style=\"{ '--delay': visibleIndex * effectiveStagger + 'ms' }\"`。",
          "动画写在 scoped CSS 的 `@keyframes` 里（opacity / translateY / blur），`animation-fill-mode: both`。",
          "`prefers-reduced-motion` 下关闭动画；容器加 `aria-label`，span 加 `aria-hidden`。",
        ],
        en: [
          'Single-file component with `<script setup lang="ts">`; do not add any dependency.',
          "Build lines / units with `computed`, supporting `wordMode` and `maxDelayMs`; preserve whitespace and punctuation and keep invisible characters out of the delay index. Render spans with `:style=\"{ '--delay': visibleIndex * effectiveStagger + 'ms' }\"`.",
          "Put the animation in scoped `@keyframes` (opacity / translateY / blur) with `animation-fill-mode: both`.",
          "Disable the animation under `prefers-reduced-motion`; `aria-label` on the container, `aria-hidden` on the spans.",
        ],
      },
    },
  },
  sourcePath: "components/effects/StaggeredText.tsx",
  verified: {
    status: "pending",
    note: {
      zh: "提示词与演示共用同一套参数；尚未在真实 Cursor / Claude Code 项目中实测。",
      en: "Demo and prompt share the same parameters; not yet tested in a real Cursor or Claude Code project.",
    },
  },
  checklist: {
    zh: [
      "默认中文按字、英文按词；开启 `wordMode` 后中文按词。`Intl.Segmenter` 保护组合字符、变体选择符与连写表情，缺少分词能力时保留完整片段；空白、换行、标点都在。",
      "动画按可见单元顺序启动，间隔使用有效间隔（上限会等比压缩），首末可见单元延迟不超过 `maxDelayMs`；不可见字符不单独播放也不占延迟。",
      "模糊在前 70% 单元时长内退完，位移与透明度到终点；`blur=0` 时不创建模糊滤镜，`rise=0` 不位移。",
      "第一帧符合初始状态，动画前后高度与行数一致，文字可选中，可复制原文。",
      "屏幕阅读器只读一次完整原文（aria-label），动画 span 为 aria-hidden；服务端首帧与客户端水合一致，不出现警告。",
      "prefers-reduced-motion 下直接显示最终文字。",
      "波浪模式支持暂停与继续，连续重播不叠帧，换 key 重新挂载干净；没有定时器/监听泄漏；渲染数值与规格一致。",
    ],
    en: [
      "CJK splits per character and Latin per word by default; `wordMode` splits Chinese into words. `Intl.Segmenter` protects combining marks, variation selectors and joined emoji, and keeps the full fragment when segmentation is unavailable; whitespace, line breaks and punctuation survive.",
      "Visible units start in order using the effective stagger (the cap compresses the gap proportionally); the first-to-last visible delay never exceeds `maxDelayMs`, and invisible characters neither animate nor consume a delay.",
      "Blur clears within the first 70% of the unit duration while offset and opacity run to the end; `blur=0` creates no blur filter and `rise=0` does not move.",
      "First frame matches the initial state, height and line count stay stable, and text can be selected and copied as written.",
      "Screen readers read the full original once (aria-label), animated spans are aria-hidden, and server markup matches client hydration without warnings.",
      "prefers-reduced-motion renders the final text immediately.",
      "The wave can pause and resume. Repeated replays never overlap frames and a remount with a new key restarts cleanly; no timers or listeners leak; rendered numbers match the spec.",
    ],
  },
  previewParams: {
    stagger: 40,
    duration: 520,
    rise: 18,
    blur: 5,
  },
  previewScale: 0.72,
  extraRows: (params: Params, locale: Locale): SpecRow[] => {
    const stagger = readNumber(params, "stagger", 45);
    const duration = readNumber(params, "duration", 520);
    const wordMode = readBool(params, "wordMode", false);
    const maxDelayMs = readNumber(params, "maxDelayMs", 0);
    return [
      {
        label: locale === "zh" ? "拆分规则" : "Split rule",
        value:
          locale === "zh"
            ? wordMode
              ? "中文按词 / 英文按词"
              : "中文单字 / 英文单词"
            : wordMode
              ? "Chinese words / Latin words"
              : "CJK chars / Latin words",
      },
      { label: locale === "zh" ? "缓动" : "Easing", value: STAGGERED.easing, mono: true },
      {
        label: locale === "zh" ? "节奏" : "Cadence",
        value:
          locale === "zh"
            ? `${stagger}ms 间隔${maxDelayMs > 0 ? `（上限 ${maxDelayMs}ms）` : ""} · ${duration}ms 单元`
            : `${stagger}ms gap${maxDelayMs > 0 ? ` (cap ${maxDelayMs}ms)` : ""} · ${duration}ms per unit`,
      },
      {
        label: locale === "zh" ? "字号" : "Font size",
        value: `${STAGGERED.text.fontSize}px · ${STAGGERED.text.fontWeight}`,
      },
      {
        label: locale === "zh" ? "行高" : "Line height",
        value: String(STAGGERED.text.lineHeight),
      },
      {
        label: locale === "zh" ? "无障碍" : "A11y",
        value: locale === "zh" ? "aria-label 全文 + span aria-hidden" : "aria-label + aria-hidden spans",
      },
    ];
  },
};
