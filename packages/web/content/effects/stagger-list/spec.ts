import type { Locale } from "@/lib/i18n";
import { STAGGER_LIST } from "./constants";
import {
  formatNumber,
  readBool,
  readNumber,
  type EffectSpec,
  type Params,
  type SpecRow,
} from "../types";

export { STAGGER_LIST } from "./constants";

export const staggerListSpec: EffectSpec = {
  slug: "stagger-list",
  status: "live",
  category: "layout",
  name: { zh: "列表错落入场", en: "Staggered List" },
  tagline: {
    zh: "一组内容，一件接一件落到位置上",
    en: "A list that lands one row at a time",
  },
  description: {
    zh: `列表第一次出现时，每一行用 ${STAGGER_LIST.defaults.duration}ms 做一次 fade-up：透明度从 0 到 1，位置从下方 ${STAGGER_LIST.defaults.rise}px 回到 0，缓动 ${STAGGER_LIST.easing}，fill-mode both 保证第一帧就是初始态，不会先闪出最终态。相邻两行相差 ${STAGGER_LIST.defaults.stagger}ms，延迟在第 ${STAGGER_LIST.defaults.cap} 项之后封顶，长列表不会越等越久。开启新增行入场后，后续只让本次新出现的行按加入顺序错落入场，重排、改文案或父组件重渲染都不惊动旧行；手动重播重新挂载列表，整组从头再来。`,
    en: `The first time the list appears, every row fades up over ${STAGGER_LIST.defaults.duration}ms: opacity 0 → 1 while it travels ${STAGGER_LIST.defaults.rise}px up to rest, eased with ${STAGGER_LIST.easing}, filled both ways so the first frame already sits at the initial state instead of flashing the end state. Rows start ${STAGGER_LIST.defaults.stagger}ms apart and the delay caps after item ${STAGGER_LIST.defaults.cap}, so long lists never crawl. With added-row entrances enabled, only rows that first appear in a later update fade in, in the order they were added; reordering, copy edits or parent re-renders leave existing rows alone. Replay remounts the list and restarts the whole group.`,
  },
  tags: ["list", "stagger", "entrance"],
  params: [
    {
      kind: "number",
      key: "stagger",
      label: { zh: "行间隔", en: "Stagger" },
      unit: "ms",
      min: 10,
      max: 100,
      step: 5,
      default: STAGGER_LIST.defaults.stagger,
    },
    {
      kind: "number",
      key: "duration",
      label: { zh: "单项时长", en: "Row duration" },
      unit: "ms",
      min: 160,
      max: 700,
      step: 20,
      default: STAGGER_LIST.defaults.duration,
    },
    {
      kind: "number",
      key: "rise",
      label: { zh: "上浮距离", en: "Rise distance" },
      unit: "px",
      min: 0,
      max: 32,
      step: 2,
      default: STAGGER_LIST.defaults.rise,
    },
    {
      kind: "number",
      key: "cap",
      label: { zh: "延迟封顶项数", en: "Delay cap (items)" },
      unit: "",
      min: 2,
      max: 20,
      step: 1,
      default: STAGGER_LIST.defaults.cap,
    },
    {
      kind: "boolean",
      key: "animateAdded",
      label: { zh: "新增行入场", en: "Animate added rows" },
      default: STAGGER_LIST.defaults.animateAdded,
    },
  ],
  stacks: {
    react: {
      label: "React + Tailwind + CSS keyframes",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4，入场用纯 CSS keyframes，不引入动画库",
        en: "React 19 + TypeScript + Tailwind CSS v4 with pure CSS keyframes — no animation library",
      },
      files: ["components/effects/StaggerList.tsx"],
      deps: [],
      depsNote: {
        zh: "无需额外依赖：keyframes 由组件内的 `<style>` 注入，逐行动画只依赖 CSS 变量。",
        en: "No extra dependencies: the keyframes live in an inline `<style>` and rows animate with CSS variables only.",
      },
      notes: {
        zh: [
          '文件顶部加 `"use client"`；在组件里用 `<style>` 注入 `stagger-list-in` keyframes，并在 `prefers-reduced-motion: reduce` 里用 `!important` 关掉动画与位移。',
          '导出 `StaggerList`（props：`items`、`stagger`、`duration`、`rise`、`cap`、`animate`、`animateAdded`、`className`、`style`、`label`）与纯函数 `staggerStyle(index, step = 30, max = 8)`，后者返回 `{ animationDelay: Math.min(index, max) * step + "ms" }`。',
          "把 `staggerStyle(index, stagger, cap)` 的结果放到每行的行内 `style`；时长与上浮距离通过 CSS 变量 `--stagger-duration` / `--stagger-rise` 从 `ul` 统一下发，改 props 不用改 keyframes。",
          "每行 `animation: ... both`，首帧即初始态；只动 `transform` 与 `opacity`，绝不逐帧改 width / height / top / left。",
          "用稳定的 `item.id` 比对前后集合：初次挂载给每一行按列表索引记一个等待顺序；之后当 `animateAdded` 开启时，只给新出现的 id 按本次加入顺序从 0 重新编号。行内延迟统一用 `staggerStyle(order, stagger, cap)`，旧行不加动画 class、不写延迟，重排和改文案不会改动旧行的顺序。",
          "每行在自己的 `animationend` 或 `animationcancel` 后只清除自己的播放标记；删除行时同步从记录里移除，空列表与末行中途删除都能安全结束。`animateAdded` 关闭时新增行直接显示最终态；换 key 重新挂载重置整组，手动重播就是这样从头开始。",
        ],
        en: [
          'Add `"use client"` at the top of the file. Inject the `stagger-list-in` keyframes through an inline `<style>` and override them with `!important` inside `prefers-reduced-motion: reduce`.',
          'Export `StaggerList` with props `items`, `stagger`, `duration`, `rise`, `cap`, `animate`, `animateAdded`, `className`, `style`, `label`, plus the pure helper `staggerStyle(index, step = 30, max = 8)` returning `{ animationDelay: Math.min(index, max) * step + "ms" }`.',
          "Pass `staggerStyle(index, stagger, cap)` into each row's inline `style`; publish duration and rise as the CSS variables `--stagger-duration` / `--stagger-rise` on the `ul` so changing props never rewrites the keyframes.",
          "Give every row `animation: ... both` so the first frame is already the initial state; animate `transform` and `opacity` only — never width, height, top or left.",
          "Compare stable `item.id` values with the previous set. On first mount give every row an order from its list index; later, when `animateAdded` is on, give only newly appeared ids an order starting from 0 in the order they were added. Compute each row's delay with `staggerStyle(order, stagger, cap)`; existing rows get no animation class and no delay, and reordering or copy edits leave their state alone.",
          "Clear each row's own playing flag on its `animationend` or `animationcancel`. When a row disappears, drop it from the tracked set as well, so an empty list or a removed last row settles safely. With `animateAdded` off, new rows render in their final state; a new key remounts and resets the whole group for manual replay.",
        ],
      },
    },
    vanilla: {
      label: "Vanilla HTML/CSS/JS",
      context: {
        zh: "原生 HTML/CSS/JS 项目（无框架、无构建步骤）",
        en: "plain HTML/CSS/JS project (no framework, no build step required)",
      },
      files: ["stagger-list.js", "stagger-list.css"],
      deps: [],
      depsNote: {
        zh: "无。不要引入任何第三方包、框架或构建步骤。",
        en: "none. Do not add any package, framework or build step.",
      },
      notes: {
        zh: [
          "`stagger-list.css` 定义 `@keyframes stagger-list-in` 与 `.stagger-list-item`，用 CSS 变量 `--stagger-duration` / `--stagger-rise` 控制数值；`stagger-list.js` 导出 `staggerList(list, options = {})`，返回 `{ destroy() }`。",
          "按 `min(index, cap) * stagger` 给每行写 `style.animationDelay`，绝对不要用链式 `setTimeout` 逐行启动动画。",
          "行元素用真实 `<li>`，列表用 `<ul aria-label>`；`replay()` 重建行节点实现重新挂载，这是唯一的重播方式。",
          "`prefers-reduced-motion: reduce` 用媒体查询覆盖为 `animation: none`、`opacity: 1`、`transform: none`，不要靠 JS 判断。",
          "`options.animateAdded` 默认开启：按行 `data-id` 比对前后集合，新出现的节点只按本次加入顺序写 `min(addedIndex, cap) * stagger` 的延迟；已有节点不加动画 class 或 delay，重排与改文案保持静止。每行在 `animationend` / `animationcancel` 后清理自己，`replay()` 重建整组行并从零开始。",
        ],
        en: [
          "`stagger-list.css` declares `@keyframes stagger-list-in` and `.stagger-list-item` driven by the `--stagger-duration` / `--stagger-rise` variables; `stagger-list.js` exports `staggerList(list, options = {})` returning `{ destroy() }`.",
          "Set `style.animationDelay` per row from `min(index, cap) * stagger`; never start the rows with chained `setTimeout` calls.",
          "Use real `<li>` rows inside a `<ul aria-label>`; remount the rows inside `replay()` — that is the only way to replay.",
          "Handle `prefers-reduced-motion: reduce` in CSS (`animation: none`, `opacity: 1`, `transform: none`), not in JavaScript.",
          "`options.animateAdded` defaults to on: compare `data-id` values with the previous set and give newly inserted rows delays from `min(addedIndex, cap) * stagger` in the order they were added. Existing nodes get no animation class or delay, so reordering and copy edits keep them still. Each row cleans itself on `animationend` / `animationcancel`; `replay()` rebuilds the whole group from zero.",
        ],
      },
    },
    gsap: {
      label: "React + GSAP 3",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4 + GSAP 3",
        en: "React 19 + TypeScript + Tailwind CSS v4 + GSAP 3",
      },
      files: ["components/effects/StaggerList.tsx"],
      deps: ["gsap@3"],
      depsNote: {
        zh: "项目已安装 `gsap@3`，只从 `gsap` 引入。不要新增任何其他包。",
        en: "`gsap@3` is already installed. Import `gsap` only; do not add any other package.",
      },
      notes: {
        zh: [
          '文件顶部加 `"use client"`；在 `useEffect` 里用 `gsap.context()` 建 tween，cleanup 调用 `ctx.revert()`，父组件重渲染不重建。',
          "每行 `gsap.fromTo(row, { opacity: 0, y: rise }, { opacity: 1, y: 0, duration: duration / 1000, delay: Math.min(index, cap) * stagger / 1000, ease: \"power2.out\", overwrite: \"auto\" })`。",
          "GSAP 没有与 `cubic-bezier(0.2, 0.8, 0.2, 1)` 完全等价的 ease，用 `power2.out` 贴近起始的手感；duration、rise、delay 三个数值必须精确。",
          "只动 `transform` 与 `opacity`；重播只能靠重新挂载（新 key），不要在已挂载的 tween 上重复播放。",
          "`animateAdded` 默认开启：在 `useEffect` 里按稳定 id 比较前后集合，初次挂载按列表索引建 tween，之后只给新增 id 按本次加入顺序计算 `min(addedIndex, cap) * stagger / 1000` 的延迟并建 fromTo；旧 id 不重建 tween，重排、改文案和父组件重渲染不重播。每个新 tween 完成或取消后清除该行的 opacity / transform，取消与卸载时 kill，整组重播或卸载时由 `ctx.revert()` 回收。",
          "导出 `StaggerList`，props 与 React 版一致（参数默认值来自 constants）。",
        ],
        en: [
          'Add `"use client"`; build the tween inside `useEffect` with `gsap.context()` and clean up with `ctx.revert()` so parent re-renders never rebuild it.',
          "For every row: `gsap.fromTo(row, { opacity: 0, y: rise }, { opacity: 1, y: 0, duration: duration / 1000, delay: Math.min(index, cap) * stagger / 1000, ease: \"power2.out\", overwrite: \"auto\" })`.",
          "GSAP has no exact equivalent of `cubic-bezier(0.2, 0.8, 0.2, 1)`; `power2.out` approximates the same feel. Duration, rise and delay must be exact.",
          "Animate `transform` and `opacity` only; replaying means remounting (new key) — never replay a tween on an already mounted list.",
          "`animateAdded` defaults to on: compare stable ids inside `useEffect`. On first mount build tweens by list index; later, give only new ids a delay of `min(addedIndex, cap) * stagger / 1000` in the order they were added and build their fromTo tween. Existing ids never rebuild their tweens, so reordering, copy edits and parent re-renders do not replay them. Clear each row's opacity / transform when its tween finishes or is canceled, kill it on cancel and unmount, and call `ctx.revert()` when the whole group replays or unmounts.",
          "Export `StaggerList` with the same props as the React version (defaults from constants).",
        ],
      },
    },
    vue: {
      label: "Vue 3 + Tailwind",
      context: {
        zh: "Vue 3 + TypeScript + Tailwind CSS v4（`<script setup>`）",
        en: "Vue 3 + TypeScript + Tailwind CSS v4 (`<script setup>`)",
      },
      files: ["components/effects/StaggerList.vue"],
      deps: [],
      depsNote: {
        zh: "不新增。项目里已经有 Vue 3 和 Tailwind。",
        en: "none new. Vue 3 and Tailwind are already available in the project.",
      },
      notes: {
        zh: [
          "单文件组件，`<script setup lang=\"ts\">`，props 用 `withDefaults(defineProps<StaggerListProps>(), { ... })` 声明并带默认值。",
          "在 `<script setup>` 里实现同一个纯函数 `staggerStyle(index, step = 30, max = 8)`，每行用 `:style=\"{ animationDelay: staggerStyle(index, stagger, cap).animationDelay }\"`。",
          "用 `ref(false)` 记录是否已经播完，最后一行 `@animationend` 时置位；父组件重渲染不重播。",
          "reduced-motion 用样式里的媒体查询覆盖，不要靠 JS 分支；只动 transform / opacity。",
          "`animateAdded` 默认开启：用 `watch` 按稳定 id 比较前后集合，初次挂载按列表索引记录等待顺序，之后只给新增 id 按本次加入顺序编号；已有行不加动画 class 或延迟，重排、改文案和父组件重渲染不重播。每行在 `@animationend` / `@animationcancel` 后清除自己，删除行时同步移除，`key` 重新挂载时整组重置。",
        ],
        en: [
          "Single-file component with `<script setup lang=\"ts\">`; declare props through `withDefaults(defineProps<StaggerListProps>(), { ... })` including the defaults.",
          "Implement the same pure `staggerStyle(index, step = 30, max = 8)` helper inside `<script setup>` and bind it per row with `:style=\"{ animationDelay: staggerStyle(index, stagger, cap).animationDelay }\"`.",
          "Keep a `ref(false)` for the one-shot and flip it on the last row's `@animationend`; a parent re-render must not replay.",
          "Handle reduced motion in a media query in the stylesheet, not with a JS branch; animate transform / opacity only.",
          "`animateAdded` defaults to on: use a `watch` on stable ids. On first mount record each row's order from its list index; later, number only newly seen ids in the order they were added. Existing rows get no animation class or delay, so reordering, copy edits and parent re-renders do not replay them. Each row clears itself on `@animationend` / `@animationcancel`, removals are tracked too, and a new `key` remount resets the whole group.",
        ],
      },
    },
  },
  sourcePath: "components/effects/StaggerList.tsx",
  verified: {
    status: "pending",
    note: {
      zh: "提示词与演示共用同一套参数；尚未在真实 Cursor / Claude Code 项目中实测。",
      en: "Demo and prompt share the same parameters; not yet tested in a real Cursor or Claude Code project.",
    },
  },
  checklist: {
    zh: [
      "每行的时长、上浮距离、行间隔与延迟封顶值都和当前参数完全一致（默认 320ms / 12px / 30ms / 8），延迟严格等于 min(index, cap) × stagger。",
      "开启新增行入场后，在 6 行后追加两行，新行的延迟分别为 0 与 min(1, cap) × stagger，原 6 行立即保持可见且没有动画 class 或内联延迟。",
      "重排、修改标题或说明、父组件重渲染都不重播旧行；20 行列表的延迟仍按 min(顺序, cap) × stagger 封顶。每行在 animationend 或 animationcancel 时只清理自己，移除动画 class 与内联延迟；末行中途删除和空列表都安全结束，新增内容自然增高时不产生其他位移。",
      "在入场后 60–80ms 采样，已经开始的行都严格处于起点与终点之间（opacity 0–1、translateY 0–rise），没有跳帧或先闪出最终态。",
      "「重播」按钮用新 key 重新挂载，整组（包括已添加的行）从头再来，按钮可聚焦，Enter / Space 能触发，焦点环可见（2px lime，外扩 3px）。",
      "prefers-reduced-motion 下不播动画、没有位移、不保留内联延迟，初次显示与后来新增的行在首帧都是最终态。",
      "控制台 0 报错 / 警告；父组件重渲染不会重播；卸载后没有残留的 `<style>` 或定时器。",
    ],
    en: [
      "Every row uses exactly the configured duration, rise and stagger (defaults 320ms / 12px / 30ms / 8), with delay strictly `min(index, cap) × stagger`.",
      "With added-row entrances on, adding two rows after six gives the new rows delays of 0 and min(1, cap) × stagger; the original six stay visible at once with no animation class or inline delay.",
      "Reordering, editing titles or metadata and parent re-renders never replay existing rows; a 20-row list still caps delay at `min(order, cap) × stagger`. Each row cleans only itself on `animationend` or `animationcancel`, removing its animation class and inline `animation-delay`; a last-row removal mid-flight and an empty list settle safely, and added rows grow the list naturally without shifting other geometry during one entrance.",
      "Sampling 60–80ms after the entrance starts, every row that has started is strictly between its start and end state (opacity 0–1, translateY 0–rise) — nothing pops or flashes the end state.",
      "The Replay button remounts with a new key and restarts the whole group, including rows added through the demo; it is focusable, fires on Enter / Space and keeps a visible 2px lime focus ring at a 3px offset.",
      "prefers-reduced-motion: no animation, no offset and no inline delay; the first paint and newly added rows are all at their final state.",
      "Zero console errors or warnings; a parent re-render never replays; unmounting leaves no stray `<style>` tag or timer.",
    ],
  },
  previewParams: {
    stagger: 60,
    duration: 320,
    rise: 12,
    cap: 6,
  },
  previewScale: 0.82,
  previewWidth: 340,
  extraRows: (params: Params, locale: Locale): SpecRow[] => {
    const stagger = readNumber(params, "stagger", STAGGER_LIST.defaults.stagger);
    const duration = readNumber(params, "duration", STAGGER_LIST.defaults.duration);
    const cap = readNumber(params, "cap", STAGGER_LIST.defaults.cap);
    const animateAdded = readBool(
      params,
      "animateAdded",
      STAGGER_LIST.defaults.animateAdded,
    );
    const rows = STAGGER_LIST.demo.rows;
    const maxDelay = Math.min(rows - 1, cap) * stagger;
    return [
      {
        label: locale === "zh" ? "逐项延迟上限" : "Max row delay",
        value: `${formatNumber(cap * stagger, 2)}ms`,
        mono: true,
      },
      {
        label: locale === "zh" ? `${rows} 行总时长` : `Total for ${rows} rows`,
        value: `${formatNumber(maxDelay + duration, 2)}ms`,
        mono: true,
      },
      {
        label: locale === "zh" ? "缓动" : "Easing",
        value: STAGGER_LIST.easing,
        mono: true,
      },
      {
        label: locale === "zh" ? "新增行入场" : "Added rows",
        value: animateAdded
          ? locale === "zh"
            ? "仅新行，按加入顺序起播"
            : "new rows only, in added order"
          : locale === "zh"
            ? "关闭"
            : "off",
      },
      {
        label: locale === "zh" ? "重播方式" : "Replay",
        value:
          locale === "zh" ? "用新 key 重新挂载列表" : "remount the list with a new key",
      },
    ];
  },
};
