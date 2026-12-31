import type { Locale } from "@/lib/i18n";
import { MAGNETIC } from "./constants";
import {
  formatNumber,
  readBool,
  readNumber,
  type EffectSpec,
  type Params,
  type SpecRow,
} from "../types";

export { MAGNETIC } from "./constants";

export const magneticButtonSpec: EffectSpec = {
  slug: "magnetic-button",
  status: "live",
  category: "pointer",
  name: { zh: "磁吸按钮", en: "Magnetic Button" },
  tagline: {
    zh: "指针靠近时，按钮会轻轻倾向你",
    en: "The button leans toward your cursor",
  },
  description: {
    zh: `在按钮周围建立一个看不见的磁场：指针进入范围内，按钮被朝指针方向拉动，离开后由弹簧带回原位；按钮内文字以 ${MAGNETIC.labelFollow * 100}% 的比例跟随，形成轻微视差。`,
    en: `An invisible field around the button: inside its radius the button is pulled toward the pointer, and a spring carries it back when the pointer leaves. The label follows at ${MAGNETIC.labelFollow * 100}% for a subtle parallax.`,
  },
  tags: ["pointer", "hover", "spring", "button"],
  params: [
    {
      kind: "number",
      key: "radius",
      label: { zh: "磁场半径", en: "Field radius" },
      unit: "px",
      min: 80,
      max: 220,
      step: 5,
      default: MAGNETIC.defaults.radius,
    },
    {
      kind: "number",
      key: "pull",
      label: { zh: "吸附距离", en: "Pull distance" },
      unit: "px",
      min: 0,
      max: 36,
      step: 1,
      default: MAGNETIC.defaults.pull,
    },
    {
      kind: "number",
      key: "stiffness",
      label: { zh: "弹簧刚度", en: "Stiffness" },
      unit: "",
      min: 60,
      max: 600,
      step: 10,
      default: MAGNETIC.defaults.stiffness,
    },
    {
      kind: "number",
      key: "damping",
      label: { zh: "阻尼", en: "Damping" },
      unit: "",
      min: 6,
      max: 40,
      step: 1,
      default: MAGNETIC.defaults.damping,
    },
    {
      kind: "number",
      key: "scale",
      label: { zh: "悬停缩放", en: "Hover scale" },
      unit: "×",
      min: 1,
      max: 1.1,
      step: 0.005,
      default: MAGNETIC.defaults.scale,
    },
    {
      kind: "boolean",
      key: "glow",
      label: { zh: "指针光晕", en: "Pointer glow" },
      default: MAGNETIC.defaults.glow,
    },
  ],
  stacks: {
    react: {
      label: "React + Tailwind + Motion",
      context: {
        zh: "React 19 + TypeScript + Tailwind CSS v4 + Motion v14（`motion` 包）",
        en: "React 19 + TypeScript + Tailwind CSS v4 + Motion v14 (the `motion` package)",
      },
      files: ["components/effects/MagneticButton.tsx"],
      deps: ["motion@14"],
      depsNote: {
        zh: "项目已安装 `motion@14`，从 `motion/react` 引入。不要新增任何其他包。",
        en: "`motion@14` is already installed. Import from `motion/react`. Do not add any other package.",
      },
      notes: {
        zh: [
          "文件顶部加 `\"use client\"`。",
          "外层磁场容器固定为 `radius × 2` 的正方形且不参与位移；所有坐标都从这个静态矩形换算，按钮自身的位移不能改变中心。复用 `computeMagneticOffset`：中心与边界处偏移为 0，约 63% 半径处吸附最强。",
          "用 `useMotionValue` 存目标值，再用 `useSpring`（来自 `motion/react`）驱动按钮位移。用当前位移和缩放把指针位置换算成光晕在按钮内的坐标。文字跟随比例为 `labelFollow`（0.35），按下缩放 `touchScale`（0.98），松开指针、按键抬起或失焦都恢复到悬停缩放。",
          "`glow` 关闭或 `pull` 为 0 时移除光晕层并停止更新光晕坐标；参数变化后用当前静态中心重新计算。触屏不做吸附与光晕，但保留可按压的缩放。",
          "导出 `MagneticButton`，props 为 `radius`、`pull`、`stiffness`、`damping`、`scale`、`glow`、`children`、`className`。",
          "布局用 Tailwind；光晕层用固定 radial-gradient 搭配 `x` / `y` transform 与 `opacity` 跟随指针，避免每帧重绘背景。`useReducedMotion()` 为真时直接把所有弹簧数值跳到静止值并清空指针状态。",
        ],
        en: [
          'Add `"use client"` at the top of the file.',
          "Keep the outer field wrapper at a fixed `radius × 2` square that never moves; derive every coordinate from that static rectangle so the button's own offset cannot shift the center. Reuse `computeMagneticOffset`: pull is 0 at the center and boundary, with the strongest pull near 63% of the radius.",
          "Store target values in `useMotionValue` and animate the button with `useSpring` from `motion/react`. Convert the pointer position to local glow coordinates using the current button offset and scale. The label follows at `labelFollow` (0.35) and press scales to `touchScale` (0.98); pointer release, key release, and blur restore the hover scale.",
          "When `glow` is off or `pull` is 0, remove the glow layer and stop updating glow coordinates. Recompute from the current static center when params change. Touch skips pull and glow but keeps press feedback.",
          "Export `MagneticButton` with props `radius`, `pull`, `stiffness`, `damping`, `scale`, `glow`, `children`, `className`.",
          "Use Tailwind for layout. Move a static radial-gradient glow layer with `x` / `y` transforms and `opacity` instead of repainting `background` every frame. When `useReducedMotion()` is true, jump every spring to its resting value and clear pointer state.",
        ],
      },
    },
    vanilla: {
      label: "Vanilla HTML/CSS/JS",
      context: {
        zh: "原生 HTML/CSS/JS 项目（无框架、无构建步骤）",
        en: "plain HTML/CSS/JS project (no framework, no build step required)",
      },
      files: ["magnetic-button.js", "magnetic-button.css"],
      deps: [],
      depsNote: {
        zh: "无。不要引入任何第三方包、框架或构建步骤。",
        en: "none. Do not add any package, framework or build step.",
      },
      notes: {
        zh: [
          "`magnetic-button.js` 导出 `magneticButton(button, options = {})`，返回 `{ destroy() }`；`magnetic-button.css` 提供基础样式。",
          "弹簧用 `requestAnimationFrame` + 半隐式欧拉积分实现：`v += (-k * x - c * v) / m * dt; x += v * dt;`，`dt` 上限 1/30 秒。",
          "指针事件绑定在按钮的磁场容器上（`[data-magnetic-field]`，缺省用 `button.parentElement`），不要绑定到 document。",
          "所有监听在 `destroy()` 中移除，`cancelAnimationFrame` 也一并处理。",
        ],
        en: [
          "`magnetic-button.js` exports `magneticButton(button, options = {})` returning `{ destroy() }`; `magnetic-button.css` holds the base styling.",
          "Implement the spring with `requestAnimationFrame` and semi-implicit Euler: `v += (-k * x - c * v) / m * dt; x += v * dt;` with `dt` clamped to 1/30s.",
          "Bind pointer events on the field element (`[data-magnetic-field]`, fallback `button.parentElement`), never on `document`.",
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
      files: ["components/effects/MagneticButton.tsx"],
      deps: ["gsap@3"],
      depsNote: {
        zh: "项目已安装 `gsap@3`，只从 `gsap` 引入。不要新增任何其他包。",
        en: "`gsap@3` is already installed. Import `gsap` only; do not add any other package.",
      },
      notes: {
        zh: [
          "文件顶部加 `\"use client\"`；用 `gsap.context()` 或 `useEffect` 清理所有 tween。",
          "GSAP 没有弹簧原语：跟随用 `gsap.quickTo(el, \"x\", { duration: 0.16, ease: \"power2.out\" })`，释放用 `gsap.to(el, { x: 0, y: 0, duration: 0.85, ease: \"elastic.out(1, 0.45)\" })`。",
          "把规格里的 stiffness / damping 当作目标手感的参考值，调 elastic 的振幅与周期去贴近它，但半径、吸附距离、缩放必须精确。",
          "导出 `MagneticButton`，props 与 React 版一致。",
        ],
        en: [
          'Add `"use client"`; clean up every tween with `gsap.context()` or in `useEffect` cleanup.',
          'GSAP has no spring primitive: follow with `gsap.quickTo(el, "x", { duration: 0.16, ease: "power2.out" })` and release with `gsap.to(el, { x: 0, y: 0, duration: 0.85, ease: "elastic.out(1, 0.45)" })`.',
          "Treat stiffness / damping as the target feel and tune the elastic amplitude/period to match it — radius, pull distance and scale must be exact.",
          "Export `MagneticButton` with the same props as the React version.",
        ],
      },
    },
    vue: {
      label: "Vue 3 + Tailwind",
      context: {
        zh: "Vue 3 + TypeScript + Tailwind CSS v4（`<script setup>`）",
        en: "Vue 3 + TypeScript + Tailwind CSS v4 (`<script setup>`)",
      },
      files: ["components/effects/MagneticButton.vue"],
      deps: [],
      depsNote: {
        zh: "不新增。项目里已经有 Vue 3 和 Tailwind。",
        en: "none new. Vue 3 and Tailwind are already available in the project.",
      },
      notes: {
        zh: [
          "单文件组件，`<script setup lang=\"ts\">`，不要引入任何新依赖。",
          "用 `ref` 保存位移，`requestAnimationFrame` + 半隐式欧拉做弹簧；`onUnmounted` 中 `cancelAnimationFrame` 并移除监听。",
          "props 用 `withDefaults(defineProps<Props>(), {...})` 声明并带默认值。",
          "样式用 Tailwind 工具类，精确数值用任意值。",
        ],
        en: [
          'Single-file component with `<script setup lang="ts">`; do not add any dependency.',
          "Keep the offset in `ref`s, run the spring with `requestAnimationFrame` + semi-implicit Euler, and clean up in `onUnmounted` (cancel the frame, remove listeners).",
          "Declare props with `withDefaults(defineProps<Props>(), {...})` including defaults.",
          "Style with Tailwind utilities and arbitrary values for exact numbers.",
        ],
      },
    },
  },
  sourcePath: "components/effects/MagneticButton.tsx",
  verified: {
    status: "pending",
    note: {
      zh: "提示词与演示共用同一套参数；尚未在真实 Cursor / Claude Code 项目中实测。",
      en: "Demo and prompt share the same parameters; not yet tested in a real Cursor or Claude Code project.",
    },
  },
  checklist: {
    zh: [
      "指针靠近时按钮朝指针方向吸附，约 0.5s 内稳定，无抖动；中心与边界处不偏移，宽度或缩放变化后重新从静态中心计算。",
      "离开磁场后偏移精确回到 0，缩放回到 1。",
      "点击、键盘 Enter/Space、焦点环都仍然可用；按住缩放 0.98，松开、移出或失焦后恢复。",
      "DevTools 里只有 transform 与 opacity 变化，零布局位移。",
      "关闭光晕或把吸附距离设为 0 后不更新光晕坐标；prefers-reduced-motion 下不吸附、不缩放，但按钮仍可用。",
      "没有 console 报错或警告；卸载后所有监听与动画都被清理。",
      "渲染出的数值与规格完全一致：磁场、吸附、刚度、阻尼、缩放。",
    ],
    en: [
      "Moving the pointer near the button pulls it toward the pointer; it settles within ~0.5s with no jitter. The center and boundary produce zero offset, and a resized or scaled button still computes from the static center.",
      "Leaving the field returns the offset to exactly 0 and the scale to 1.",
      "Click, keyboard Enter/Space and the focus ring all still work. Holding scales to 0.98, and release, leave, or blur restores the hover scale.",
      "DevTools: only transform and opacity change — zero layout shift.",
      "Turning off the glow or setting pull to 0 stops updates to the glow coordinates; prefers-reduced-motion removes pull and scale while the button stays usable.",
      "No console errors or warnings; unmounting removes every listener and animation.",
      "The rendered numbers match the spec exactly — field, pull, stiffness, damping, scale.",
    ],
  },
  // Keep the home preview and the detail workbench on the same feel-setting
  // parameters. Only the visual scale differs so the field fits its card.
  previewScale: 0.9,
  extraRows: (params: Params, locale: Locale): SpecRow[] => {
    const radius = readNumber(params, "radius", 140);
    const glow = readBool(params, "glow", true) && readNumber(params, "pull", MAGNETIC.defaults.pull) > 0;
    return [
      {
        label: locale === "zh" ? "磁场容器" : "Field wrapper",
        value: `${formatNumber(radius * 2, 0)} × ${formatNumber(radius * 2, 0)} px`,
      },
      {
        label: locale === "zh" ? "质量" : "Mass",
        value: String(MAGNETIC.mass),
      },
      {
        label: locale === "zh" ? "文字视差" : "Label parallax",
        value: `${MAGNETIC.labelFollow * 100}%`,
      },
      {
        label: locale === "zh" ? "吸附曲线" : "Pull curve",
        value: `t·(1 − t^${MAGNETIC.falloff})`,
        mono: true,
      },
      {
        label: locale === "zh" ? "光晕" : "Glow",
        value: glow
          ? `${MAGNETIC.glow.diameter}px · ${MAGNETIC.glow.color}`
          : locale === "zh"
            ? "关闭"
            : "off",
        mono: true,
      },
      {
        label: locale === "zh" ? "按钮" : "Button",
        value: `${MAGNETIC.button.height}px · ${MAGNETIC.button.radius}px`,
      },
    ];
  },
};
