import type { Locale } from "@/lib/i18n";
import { GLASS } from "./constants";
import {
  formatNumber,
  readBool,
  readNumber,
  type EffectSpec,
  type Params,
  type SpecRow,
} from "../types";

export { GLASS } from "./constants";

export const liquidGlassButtonSpec: EffectSpec = {
  slug: "liquid-glass-button",
  status: "live",
  category: "pointer",
  name: { zh: "液态玻璃按钮", en: "Liquid Glass Button" },
  tagline: {
    zh: "通透、轻盈、会回弹的玻璃消息按钮",
    en: "A clear, lightweight glass message button with a jelly snap",
  },
  description: {
    zh: `一枚通透的液态玻璃消息按钮：一层毛玻璃让深色极光底纹透出来，1px 高光边勾出干净的单层胶囊，指针扫过时留下柔和的光泽；按下时轻轻压扁，松手后过冲回弹，像一块果冻。演示舞台使用深色渐变背景。`,
    en: `A clear liquid-glass message button: a frosted capsule lets a dark aurora glow show through, a 1px specular rim traces one clean pill, and a soft sheen follows the pointer. Pressing squashes it gently; releasing springs back past rest like jelly. The stage uses a dark gradient backdrop that matches the rest of the site.`,
  },
  tags: ["glass", "blur", "button", "jelly"],
  params: [
    {
      kind: "number",
      key: "blur",
      label: { zh: "背板模糊", en: "Backdrop blur" },
      unit: "px",
      min: 0,
      max: 36,
      step: 1,
      default: GLASS.defaults.blur,
    },
    {
      kind: "number",
      key: "tint",
      label: { zh: "玻璃着色", en: "Glass tint" },
      unit: "",
      min: 0.04,
      max: 0.32,
      step: 0.01,
      default: GLASS.defaults.tint,
    },
    {
      kind: "number",
      key: "bounce",
      label: { zh: "果冻回弹", en: "Jelly bounce" },
      unit: "",
      min: 0,
      max: 1,
      step: 0.05,
      default: GLASS.defaults.bounce,
    },
    {
      kind: "boolean",
      key: "highlight",
      label: { zh: "指针高光", en: "Pointer sheen" },
      default: GLASS.defaults.highlight,
    },
  ],
  stacks: {
    react: {
      label: "React + Tailwind + Motion",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4 + Motion v14（`motion` 包）",
        en: "React 19 + TypeScript + Tailwind CSS v4 + Motion v14 (the `motion` package)",
      },
      files: ["components/effects/LiquidGlassButton.tsx"],
      deps: ["motion@14"],
      depsNote: {
        zh: "项目已安装 `motion@14`，从 `motion/react` 引入。不要新增任何其他包。",
        en: "`motion@14` is already installed. Import from `motion/react`. Do not add any other package.",
      },
      notes: {
        zh: [
          "文件顶部加 `\"use client\"`。",
          "用 `useMotionValue(0)` + `animate()`（来自 `motion/react`）驱动按下量；按下的弹簧与松手的弹簧参数不同，松手时保留过冲。",
          "用 `useTransform` 从按下量与悬停量派生 `scaleX`、`scaleY`、整体上浮 `y`、箭头位移与高光透明度；指针位置只写 CSS 变量 `--mx` / `--my`，不要走 React state。",
          "玻璃面层只有一层，用行内样式写 `backdropFilter` 与 `WebkitBackdropFilter`（模糊值来自 props），并加 `overflow-hidden` + `border-radius: inherit`，否则模糊会溢出圆角。",
          "同一组 `--mx` / `--my` 同时驱动镜面高光、1px 边缘亮度和文字下方的暗色对照区；`highlight` 关闭或减少动态效果时不写坐标。键盘按下时把高光收到中心，快速再按从当前压扁量继续，不先弹回。",
          "松手弹簧按 `bounce` 计算阻尼；移出、失焦或 `pointercancel` 都要结束按压并让悬停量归零。面层底色叠加一层半透明深色，即使浏览器不支持 `backdrop-filter`，文字也保持清晰。",
          "导出 `LiquidGlassButton`，props 为 `blur`、`tint`、`bounce`、`highlight`、`title`、`subtitle`、`icon`、`onClick`、`className`。",
          "用 `useReducedMotion()` 降级：不做形变、上浮与高光跟随，按钮仍可点击、仍有焦点环。",
        ],
        en: [
          'Add `"use client"` at the top of the file.',
          "Drive the press amount with `useMotionValue(0)` + `animate()` from `motion/react`; press-in and release use different springs so the release overshoots.",
          "Derive `scaleX`, `scaleY`, the whole-button lift `y`, arrow shift and sheen opacity with `useTransform`; write pointer coordinates to CSS vars `--mx` / `--my`, never to React state.",
          "Use a single glass face layer; set `backdropFilter` and `WebkitBackdropFilter` inline from the blur prop and give it `overflow-hidden` plus `border-radius: inherit` so the blur never bleeds outside the rim.",
          "Use the same `--mx` / `--my` pair for the specular sheen, 1px rim brightness, and a dark contrast well under the label. Skip coordinate writes when `highlight` is off or reduced motion is on. Center the sheen on keyboard press, and let a rapid re-press continue from the current squash instead of snapping back first.",
          "Compute release damping from `bounce`. Leave, blur, and `pointercancel` all end the press and reset hover. Add a translucent dark base under the tint so the label stays legible when the browser has no `backdrop-filter` support.",
          "Export `LiquidGlassButton` with props `blur`, `tint`, `bounce`, `highlight`, `title`, `subtitle`, `icon`, `onClick`, `className`.",
          "Branch on `useReducedMotion()`: no squash, lift or tracking sheen, but the button stays clickable and keeps its focus ring.",
        ],
      },
    },
    vanilla: {
      label: "Vanilla HTML/CSS/JS",
      context: {
        zh: "原生 HTML/CSS/JS 项目（无框架、无构建步骤）",
        en: "plain HTML/CSS/JS project (no framework, no build step required)",
      },
      files: ["liquid-glass-button.js", "liquid-glass-button.css"],
      deps: [],
      depsNote: {
        zh: "无。不要引入任何第三方包、框架或构建步骤。",
        en: "none. Do not add any package, framework or build step.",
      },
      notes: {
        zh: [
          "`liquid-glass-button.js` 导出 `liquidGlassButton(button, options = {})`，返回 `{ destroy() }`；`liquid-glass-button.css` 提供玻璃样式。",
          "内部结构：真实 `<button>` 里只放一个 `.lg-face` 玻璃面层，图标、文字与箭头都放在面层内；面层用 `backdrop-filter`，不要再套第二层玻璃。",
          "按下量用 `requestAnimationFrame` + 半隐式欧拉弹簧：`v += (-k * x - c * v) / m * dt; x += v * dt;`，`dt` 上限 1/30 秒；松手用更低的阻尼制造过冲。",
          "按下时只改 `transform`：`scaleX = 1 + 0.05p`、`scaleY = 1 - 0.14p`；松手回到 1。",
          "所有监听在 `destroy()` 中移除，`cancelAnimationFrame` 也一并处理。",
        ],
        en: [
          "`liquid-glass-button.js` exports `liquidGlassButton(button, options = {})` returning `{ destroy() }`; `liquid-glass-button.css` holds the glass styling.",
          "Markup: a real `<button>` containing one `.lg-face` glass layer with the icon, label and arrow inside it; the face owns `backdrop-filter` and there is no second glass layer.",
          "Run the press spring with `requestAnimationFrame` and semi-implicit Euler: `v += (-k * x - c * v) / m * dt; x += v * dt;` with `dt` clamped to 1/30s; use less damping on release for overshoot.",
          "While pressed only change `transform`: `scaleX = 1 + 0.05p`, `scaleY = 1 - 0.14p`; release brings both back to 1.",
          "Remove every listener in `destroy()` and cancel the animation frame.",
        ],
      },
    },
    gsap: {
      label: "React + GSAP 3",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4 + GSAP 3",
        en: "React 19 + TypeScript + Tailwind CSS v4 + GSAP 3",
      },
      files: ["components/effects/LiquidGlassButton.tsx"],
      deps: ["gsap@3"],
      depsNote: {
        zh: "项目已安装 `gsap@3`，只从 `gsap` 引入。不要新增任何其他包。",
        en: "`gsap@3` is already installed. Import `gsap` only; do not add any other package.",
      },
      notes: {
        zh: [
          "文件顶部加 `\"use client\"`；用 `gsap.context()` 或 `useEffect` 清理所有 tween。",
          "GSAP 没有弹簧原语：按下用 `gsap.to(el, { scaleX: 1.05, scaleY: 0.86, duration: 0.14, ease: \"power2.out\" })`，松手用 `elastic.out(1, 0.4)` 回到 1；弹性强度随 `bounce` 调整。",
          "悬停上浮与箭头右移各用 `quickTo`，玻璃面层保持单层，不要另建位移层或底托。",
          "导出 `LiquidGlassButton`，props 与 React 版一致；指针高光用 CSS 变量与 `quickTo` 更新。",
        ],
        en: [
          'Add `"use client"`; clean up every tween with `gsap.context()` or in `useEffect` cleanup.',
          'GSAP has no spring primitive: press with `gsap.to(el, { scaleX: 1.05, scaleY: 0.86, duration: 0.14, ease: "power2.out" })`, release with `elastic.out(1, 0.4)`; tune the elastic amplitude with `bounce`.',
          "Use `quickTo` for the hover lift and arrow shift; keep the glass as one face layer with no extra offset layer or base.",
          "Export `LiquidGlassButton` with the same props as the React version; update the pointer sheen with CSS vars and `quickTo`.",
        ],
      },
    },
    vue: {
      label: "Vue 3 + Tailwind",
      context: {
        zh: "Vue 3 + TypeScript + Tailwind CSS v4（`<script setup>`）",
        en: "Vue 3 + TypeScript + Tailwind CSS v4 (`<script setup>`)",
      },
      files: ["components/effects/LiquidGlassButton.vue"],
      deps: [],
      depsNote: {
        zh: "不新增。项目里已经有 Vue 3 和 Tailwind。",
        en: "none new. Vue 3 and Tailwind are already available in the project.",
      },
      notes: {
        zh: [
          "单文件组件，`<script setup lang=\"ts\">`，不要引入任何新依赖。",
          "用 `ref` 保存按下量，`requestAnimationFrame` + 半隐式欧拉做弹簧；`onUnmounted` 中 `cancelAnimationFrame` 并移除监听。",
          "玻璃面层只有一层，用 `:style` 绑定 `backdropFilter` 与 `WebkitBackdropFilter`，并保留 `overflow-hidden` 与 `border-radius: inherit`。",
          "props 用 `withDefaults(defineProps<Props>(), {...})` 声明并带默认值；指针高光写 CSS 变量。",
        ],
        en: [
          'Single-file component with `<script setup lang="ts">`; do not add any dependency.',
          "Keep the press amount in a `ref`, run the spring with `requestAnimationFrame` + semi-implicit Euler, and clean up in `onUnmounted` (cancel the frame, remove listeners).",
          "Use a single glass face layer; bind `backdropFilter` and `WebkitBackdropFilter` with `:style` and keep `overflow-hidden` plus `border-radius: inherit` on it.",
          "Declare props with `withDefaults(defineProps<Props>(), {...})` including defaults; write the pointer sheen through CSS variables.",
        ],
      },
    },
  },
  sourcePath: "components/effects/LiquidGlassButton.tsx",
  verified: {
    status: "pending",
    note: {
      zh: "提示词与演示共用同一套参数；尚未在真实 Cursor / Claude Code 项目中实测。",
      en: "Demo and prompt share the same parameters; not yet tested in a real Cursor or Claude Code project.",
    },
  },
  checklist: {
    zh: [
      "透过玻璃能清楚看到深色极光底纹的颜色过渡，按钮内部没有不透明填充。",
      "圆角外没有模糊溢出或光晕；1px 高光边完整包住玻璃面。",
      "按钮是干净的单层胶囊：没有外凸的底边、底托或第二层玻璃，投影只负责轻轻托起。",
      "按下是快速的压扁，松手只过冲一次并在约 0.6s 内稳定，没有持续抖动。",
      "标题与副标题在极光最亮和最暗处都保持清晰；按钮在触屏、鼠标和键盘下都可点击。",
      "prefers-reduced-motion 下不播放形变、上浮与高光，按钮仍保留焦点环并可触发 click。",
      "零控制台报错；卸载后监听与动画都被清理；只改变 transform / opacity / 背板滤镜。",
    ],
    en: [
      "The aurora gradient clearly shows through the glass, with no opaque fill inside the button.",
      "No blur or halo bleeds outside the rounded corners; the 1px specular rim wraps the whole glass face.",
      "The button is one clean capsule: no protruding bottom lip, base or second glass layer; shadows only lift it softly.",
      "The press squashes quickly, the release overshoots once and settles within ~0.6s, with no lingering jitter.",
      "The title and subtitle stay legible on both the brightest and darkest parts of the aurora, and the button works with touch, mouse and keyboard.",
      "With prefers-reduced-motion there is no squash, lift or tracking sheen, yet the button keeps its focus ring and still fires click.",
      "No console errors; listeners and animations are cleaned up on unmount; only transform / opacity / backdrop filter change.",
    ],
  },
  previewParams: {
    blur: 12,
    tint: 0.13,
    bounce: 0.65,
    highlight: true,
  },
  previewScale: 0.8,
  previewWidth: 360,
  extraRows: (params: Params, locale: Locale): SpecRow[] => {
    const blur = readNumber(params, "blur", GLASS.defaults.blur);
    const tint = readNumber(params, "tint", GLASS.defaults.tint);
    const bounce = readNumber(params, "bounce", GLASS.defaults.bounce);
    const highlight = readBool(params, "highlight", GLASS.defaults.highlight);
    const releaseDamping =
      GLASS.spring.releaseDampingBase -
      bounce * GLASS.spring.releaseDampingBounce;
    return [
      {
        label: locale === "zh" ? "按钮" : "Button",
        value: `${GLASS.button.width} × ${GLASS.button.height} px · ${GLASS.button.radius}px`,
      },
      {
        label: locale === "zh" ? "背板滤镜" : "Backdrop",
        value: `blur(${formatNumber(blur, 0)}px) · saturate(${GLASS.backdrop.saturate}) · brightness(${GLASS.backdrop.brightness})`,
        mono: true,
      },
      {
        label: locale === "zh" ? "着色终点" : "Tint stops",
        value: `${formatNumber(tint, 2)} → ${formatNumber(tint * 0.45, 2)} → ${formatNumber(tint * 0.75, 2)}`,
        mono: true,
      },
      {
        label: locale === "zh" ? "按下形变" : "Press",
        value: `${formatNumber(1 + GLASS.squash.x, 2)} × ${formatNumber(1 - GLASS.squash.y, 2)}`,
      },
      {
        label: locale === "zh" ? "回落弹簧" : "Release spring",
        value: `${GLASS.spring.releaseStiffness} / ${formatNumber(releaseDamping, 1)}`,
      },
      {
        label: locale === "zh" ? "高光半径" : "Sheen radius",
        value: highlight
          ? `${GLASS.sheen.size}px · ${GLASS.sheen.opacity}`
          : locale === "zh"
            ? "关闭"
            : "off",
        mono: true,
      },
    ];
  },
};
