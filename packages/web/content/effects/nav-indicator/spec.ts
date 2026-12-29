import type { Locale } from "@/lib/i18n";
import { NAV_INDICATOR } from "./constants";
import {
  formatNumber,
  readBool,
  readNumber,
  type EffectSpec,
  type Params,
  type SpecRow,
} from "../types";

export { NAV_INDICATOR } from "./constants";

export const navIndicatorSpec: EffectSpec = {
  slug: "nav-indicator",
  status: "live",
  category: "layout",
  name: { zh: "导航滑动指示条", en: "Nav Indicator" },
  tagline: {
    zh: "指示条贴着激活项滑过去，换行时立刻归位",
    en: "A measured bar glides under the active tab, and snaps when the nav wraps",
  },
  description: {
    zh: "切换标签时，指示条会按标签宽度滑动。打开墨滴相连后，可以横划预览落点，松手切换内容。连续切换时，墨滴从当前位置拉长，再收成圆点。",
    en: "The bar tracks each tab’s width. Turn on Ink Drops to preview a tab by sliding across the row, then release to select it. Each move stretches the dot from its current position and rounds it off under the new tab.",
  },
  tags: ["nav", "indicator", "measure", "墨滴相连", "ink drops"],
  params: [
    {
      kind: "number",
      key: "duration",
      label: { zh: "滑动时长", en: "Slide duration" },
      unit: "ms",
      min: 120,
      max: 500,
      step: 20,
      default: NAV_INDICATOR.defaults.duration,
    },
    {
      kind: "number",
      key: "thickness",
      label: { zh: "指示条高度", en: "Bar thickness" },
      unit: "px",
      min: 1,
      max: 4,
      step: 1,
      default: NAV_INDICATOR.defaults.thickness,
    },
    {
      kind: "boolean",
      key: "glow",
      label: { zh: "青柠微光", en: "Lime glow" },
      default: NAV_INDICATOR.defaults.glow,
    },
    {
      kind: "boolean",
      key: "elastic",
      label: { zh: "弹性拉伸", en: "Elastic stretch" },
      default: NAV_INDICATOR.defaults.elastic,
    },
    {
      kind: "boolean",
      key: "ink",
      label: { zh: "墨滴相连", en: "Ink Drops" },
      default: NAV_INDICATOR.defaults.ink,
    },
  ],
  stacks: {
    react: {
      label: "React + Tailwind",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4（不引入动画库）",
        en: "React 19 + TypeScript + Tailwind CSS v4 (no animation library)",
      },
      files: ["components/effects/NavIndicator.tsx"],
      deps: [],
      depsNote: {
        zh: "使用浏览器原生动画和 DOM 测量，无需新增依赖。",
        en: "Use browser animation APIs and DOM measurements without adding dependencies.",
      },
      notes: {
        zh: [
          '文件顶部加 `"use client"`；导出 `NavIndicator`，props 为 `items`、`value`、`onChange`、`duration`、`thickness`、`glow`、`elastic`、`ariaLabel`、`panelId`、`className`，全部可选并带默认值。',
          '导航容器 `position: relative` 且 `padding: 0`，内层 `role="tablist"` 负责换行与内边距；指示条是容器的绝对定位子元素，静息位置由 CSS 变量 `--ni-left` / `--ni-width` / `--ni-top` 提供，滑动时才用内联 `left` / `width` 覆盖。',
          "首次 useLayoutEffect 测量激活标签并直接落位。默认滑动前先用 getBoundingClientRect 取得当前视觉 left / width，清空 transform 后从这两个值开始 CSS transition；中途再次切换也从当前视觉位置重定目标并重置时长。elastic 模式复用同一起点，在 rAF 里按 cubic-bezier 插值中心与宽度，再叠加不超过 elasticMaxStretch 的拉伸：前 60% 用 ease-out 张开，后 40% 收回；拉伸后的左右边缘夹在容器内，进度到 1 后 settle，清空 transform、内联尺寸与 transition，把终值写回 CSS 变量。",
          "ResizeObserver 观察导航容器，同时监听 window resize：两者都取消 rAF 并直接落位，不播放动画；document.fonts.ready 与 loadingdone 后重新测量，避免字体到达后宽度失准；各标签 offsetTop 去重后大于 1 表示已换行，此时切换直接跳位。中途只改 duration 而目标未变时保留旧动画，不重启也不跳变。",
          '键盘：`role="tablist"` + `role="tab"`，roving tabIndex（激活项 0、其余 -1），方向键 / Home / End 切换并 `.focus()`，Enter/Space 走原生 click；`prefers-reduced-motion` 用 JS 的 matchMedia 降级为直接跳位，并在组件内 `<style>` 媒体查询里把过渡压到 0.001ms 兜底。',
        ],
        en: [
          'Add `"use client"` at the top; export `NavIndicator` with optional props `items`, `value`, `onChange`, `duration`, `thickness`, `glow`, `elastic`, `ariaLabel`, `panelId`, `className`.',
          'The nav container is `position: relative` with `padding: 0`; an inner `role="tablist"` handles wrapping and padding. The bar is an absolutely positioned child of the container: its resting position comes from the CSS variables `--ni-left` / `--ni-width` / `--ni-top`, and inline `left` / `width` only override it while sliding.',
          "The first useLayoutEffect measures the active tab and places the bar without animating. For a default move, getBoundingClientRect captures the current visual left / width, transforms are cleared, and a CSS transition of left and width starts from those values. A second selection mid-flight retargets from the current visual rect and resets the duration. The elastic mode reuses that same starting rect in a rAF loop: interpolate the center and width with cubic-bezier, then add up to elasticMaxStretch of leading-edge stretch. It grows with ease-out over the first 60% and contracts over the last 40%; stretched edges stay inside the container. At progress 1, settle clears transform, inline sizes and transition and writes the final values to CSS variables.",
          "Watch the nav container with ResizeObserver and also listen to window resize: both cancel any rAF and snap to measured values without animating. Re-measure on document.fonts.ready and loadingdone so late fonts cannot leave the bar misaligned. If the tabs have more than one distinct offsetTop the nav is wrapped, so the next selection change snaps instead of sliding. If only duration changes while the target and mode stay the same, leave the running animation alone instead of restarting or snapping.",
          'Keyboard: `role="tablist"` + `role="tab"` with a roving tabIndex (0 on the active tab, -1 on the rest). Arrow keys / Home / End move the selection and call `.focus()`; Enter/Space fire the native click. `prefers-reduced-motion` becomes an instant jump via `matchMedia`, with a `<style>` media query in the component forcing the transition to 0.001ms as a fallback.',
        ],
      },
    },
    vanilla: {
      label: "Vanilla HTML/CSS/JS",
      context: {
        zh: "原生 HTML/CSS/JS 项目（无框架、无构建步骤）",
        en: "plain HTML/CSS/JS project (no framework, no build step required)",
      },
      files: ["nav-indicator.js", "nav-indicator.css"],
      deps: [],
      depsNote: {
        zh: "无。不要引入任何第三方包、框架或构建步骤。",
        en: "none. Do not add any package, framework or build step.",
      },
      notes: {
        zh: [
          "`nav-indicator.js` 导出 `navIndicator(root, options = {})`，返回 `{ select(id), destroy() }`；根元素就是包含标签与指示条的导航容器，内部自己创建指示条。",
          "测量与动画全部使用 `offsetLeft` / `offsetWidth` 和 CSS transition；`transitionend` 里清空内联 `left` / `width` 并把终值写进 `--ni-left` / `--ni-width` / `--ni-top`。",
          '`ResizeObserver` 观察根元素、`window.addEventListener("resize", …)` 双保险，两者都只重测不动画；`offsetTop` 出现多行时直接跳位。',
          '键盘交互与 ARIA 属性（`role="tab"`、`aria-selected`、roving tabindex）由脚本同步；`destroy()` 里断开 ResizeObserver、移除 resize / keydown / click 监听，不留下任何定时器。',
        ],
        en: [
          "`nav-indicator.js` exports `navIndicator(root, options = {})` returning `{ select(id), destroy() }`. The root is the nav container that holds the tabs; the script creates the bar itself.",
          "Measure and animate with `offsetLeft` / `offsetWidth` and a CSS transition only. On `transitionend` clear inline `left` / `width` and write the final values into `--ni-left` / `--ni-width` / `--ni-top`.",
          'Watch the root with `ResizeObserver` and keep a `window.addEventListener("resize", …)` fallback — both only re-measure, never animate. When the tabs have multiple `offsetTop` values, snap instead of sliding.',
          'The script keeps `role="tab"`, `aria-selected` and the roving tabindex in sync, and `destroy()` disconnects the ResizeObserver and removes the resize / keydown / click listeners — no timers left behind.',
        ],
      },
    },
    gsap: {
      label: "React + GSAP 3",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4 + GSAP 3",
        en: "React 19 + TypeScript + Tailwind CSS v4 + GSAP 3",
      },
      files: ["components/effects/NavIndicator.tsx"],
      deps: ["gsap@3"],
      depsNote: {
        zh: "项目已安装 `gsap@3`，只从 `gsap` 引入。不要新增任何其他包。",
        en: "`gsap@3` is already installed. Import `gsap` only; do not add any other package.",
      },
      notes: {
        zh: [
          '文件顶部加 `"use client"`；用 `useLayoutEffect` 做首次测量，`gsap.set(bar, { left, width })` 直接落位，不播放动画。',
          '激活变化时用 `gsap.to(bar, { left, width, duration: 0.26, ease: "power2.out", overwrite: true })`；时长与缓动的手感必须贴近 260ms cubic-bezier(0.2, 0.8, 0.2, 1)，如果项目里有 CustomEase 也可以直接注册该曲线。',
          "`onComplete` 里把终值写进 CSS 变量并清空内联的 `left` / `width`；每次开始新动画前先 `gsap.killTweensOf(bar)`，避免两条 tween 抢同一个元素。",
          "`ResizeObserver` + `window resize` 回调里先 `gsap.killTweensOf(bar)` 再 `gsap.set` 落位（不播放）；换行时同样直接落位；卸载时 `gsap.killTweensOf(bar)` 并断开监听。",
        ],
        en: [
          'Add `"use client"`; do the first measurement in `useLayoutEffect` and place the bar with `gsap.set(bar, { left, width })` — no animation on mount.',
          'On a selection change run `gsap.to(bar, { left, width, duration: 0.26, ease: "power2.out", overwrite: true })`. The feel must match 260ms cubic-bezier(0.2, 0.8, 0.2, 1); register that curve with CustomEase if the project already has it.',
          "In `onComplete` write the final values into the CSS variables and clear inline `left` / `width`. Call `gsap.killTweensOf(bar)` before every new tween so two tweens never fight over one element.",
          "In the `ResizeObserver` + `window resize` callbacks call `gsap.killTweensOf(bar)` first, then `gsap.set` (no animation). Wrapped rows also snap. On unmount kill the tweens and disconnect every listener.",
        ],
      },
    },
    vue: {
      label: "Vue 3 + Tailwind",
      context: {
        zh: "Vue 3 + TypeScript + Tailwind CSS v4（`<script setup>`）",
        en: "Vue 3 + TypeScript + Tailwind CSS v4 (`<script setup>`)",
      },
      files: ["components/effects/NavIndicator.vue"],
      deps: [],
      depsNote: {
        zh: "不新增。项目里已经有 Vue 3 和 Tailwind。",
        en: "none new. Vue 3 and Tailwind are already available in the project.",
      },
      notes: {
        zh: [
          '单文件组件，`<script setup lang="ts">`，不要引入任何新依赖；props 用 `withDefaults(defineProps<Props>())` 声明并带默认值。',
          "模板里 `ref` 拿到容器、指示条与每个标签的 DOM；`onMounted` 里做首次测量并直接落位，`watch(active)` 里做滑动。",
          "滑动同样是一次性 CSS transition：先清空再设置内联 `left` / `width`，`transitionend` 后把终值写进 CSS 变量并清空内联样式。",
          "`ResizeObserver` 与 `window resize` 的回调只重测不动画；`onUnmounted` 里 `disconnect()`、移除监听；键盘 roving tabindex 与 `aria-selected` 在模板里同步。",
        ],
        en: [
          'Single-file component with `<script setup lang="ts">`; do not add any dependency. Declare props with `withDefaults(defineProps<Props>())` including defaults.',
          "Use template refs for the container, the bar and every tab; measure and place the bar in `onMounted`, then slide inside `watch(active)`.",
          "The slide is one CSS transition: clear and set inline `left` / `width`, then on `transitionend` write the final values into the CSS variables and clear the inline styles.",
          "The `ResizeObserver` and `window resize` callbacks only re-measure — never animate. Disconnect and remove listeners in `onUnmounted`; keep the roving tabindex and `aria-selected` in the template.",
        ],
      },
    },
  },
  sourcePath: "components/effects/NavIndicator.tsx",
  verified: {
    status: "pending",
    note: {
      zh: "演示和提示词共用参数；尚未在真实 Cursor / Claude Code 项目里跑过验收。",
      en: "Demo and prompt share the same parameters; not yet tested in a real Cursor or Claude Code project.",
    },
  },
  checklist: {
    zh: [
      "默认指示条按设定时长滑到标签下方，宽度与标签一致。墨滴模式下，圆点直径为指示条高度的 4 倍。",
      "开启弹性拉伸后，普通指示条最多多伸出 12px。墨滴移动时中间变细，落定时恢复圆形。",
      "墨滴模式下横划只预览，松手选中落点。按 Escape 或取消手势保留原标签。",
      "连续切换从当前画面接着移动，最终对准最后一次选择，清除临时变换和裁剪。",
      "首次显示、窗口缩放、字体加载、换行和 prefers-reduced-motion 下直接对齐，不播放滑动。",
      "Tab 进入后用方向键、Home 和 End 切换。焦点可见，只有选中项的 aria-selected 为 true。",
      "卸载后不再执行动画帧，清理尺寸观察器、字体和窗口监听。",
    ],
    en: [
      "The default bar slides for the chosen duration and matches the tab width. In ink mode the dot diameter is four times the bar thickness.",
      "Elastic stretch adds at most 12px to the standard bar. The ink bridge narrows in motion and settles into a circle.",
      "In ink mode, swipe to preview and release to select. Escape and canceled gestures keep the previous tab.",
      "Rapid changes continue from the visible position and end at the last selection with temporary transforms and clipping cleared.",
      "Mount, resize, font changes, wrapped rows, and prefers-reduced-motion all place the indicator immediately.",
      "Tab into the group and use arrows, Home, and End. Focus stays visible and only the selected tab has aria-selected set to true.",
      "Unmounting cancels animation frames and removes observers, font listeners, and window listeners.",
    ],
  },
  previewParams: { ink: true },
  extraRows: (params: Params, locale: Locale): SpecRow[] => {
    const ink = readBool(params, "ink", NAV_INDICATOR.defaults.ink);
    const duration = readNumber(params, "duration", NAV_INDICATOR.defaults.duration);
    const thickness = readNumber(params, "thickness", NAV_INDICATOR.defaults.thickness);
    const glow = readBool(params, "glow", NAV_INDICATOR.defaults.glow);
    const elastic = readBool(params, "elastic", NAV_INDICATOR.defaults.elastic);
    return [
      {
        label: locale === "zh" ? "滑动" : "Slide",
        value: `${formatNumber(duration, 0)}ms · ${NAV_INDICATOR.easing.css}`,
        mono: true,
      },
      {
        label: ink
          ? locale === "zh"
            ? "墨滴直径"
            : "Dot diameter"
          : locale === "zh"
            ? "指示条"
            : "Bar",
        value: ink
          ? thickness * 4 + "px"
          : locale === "zh"
            ? `${formatNumber(thickness, 0)}px 高 · 宽度实测`
            : `${formatNumber(thickness, 0)}px tall · measured width`,
      },
      {
        label: locale === "zh" ? "微光" : "Glow",
        value: glow
          ? `${NAV_INDICATOR.indicator.color} · ${NAV_INDICATOR.indicator.glowBlurNear}px`
          : locale === "zh"
            ? "关闭"
            : "off",
        mono: true,
      },
      {
        label: locale === "zh" ? "拉伸上限" : "Stretch limit",
        value: ink
          ? "≤" + (elastic ? NAV_INDICATOR.ink.elasticLimit : NAV_INDICATOR.ink.limit) + "px"
          : elastic
            ? `≤${NAV_INDICATOR.elasticMaxStretch}px · ${Math.round(NAV_INDICATOR.elasticStretchUntil * 100)}%`
            : locale === "zh"
              ? "关闭 · CSS transition"
              : "off · CSS transition",
        mono: true,
      },
    ];
  },
};
