import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { SWIPE } from "./constants";

const slug = "swipe-stack";

export const swipeStackSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "堆叠卡片滑动", en: "Swipe Stack" },
  tagline: {
    zh: "拖开顶卡，下一张随之补位，轻拖松手会弹回",
    en: "Drag the top card aside to bring the next one forward or release a short drag to spring back",
  },
  description: {
    zh: "适合相册和作品浏览。调节卡片间距和缩放看清叠放关系，分别设置拖动距离和甩动速度，决定松手时是否翻到下一张。",
    en: "For albums and portfolios. Adjust spacing and scale to reveal the stack, then set separate distance and speed thresholds for long drags and quick flicks.",
  },
  stageHint: {
    zh: "左右滑动、点击卡片或按左右方向键切换",
    en: "Swipe, click, or press Left or Right for the next card",
  },
  tags: ["card", "swipe", "stack", "drag", "flick", "手势", "拖拽", "弹簧"],
  params: [
    slider("angle", "最大转角", "Max rotation", "°", 0, 28, 1, SWIPE.angle),
    slider("gap", "堆叠间距", "Layer gap", "px", 4, 26, 1, SWIPE.gap),
    slider("scale", "后层缩放", "Layer scale", "×", 0.8, 1, 0.01, SWIPE.scale),
    slider("distance", "拖动距离阈值", "Drag threshold", "px", 30, 160, 5, SWIPE.distance),
    slider(
      "velocity",
      "甩动速度阈值",
      "Flick threshold",
      "px/s",
      250,
      1500,
      50,
      SWIPE.velocity,
    ),
    slider("damping", "回弹阻尼", "Return damping", "", 10, 48, 1, SWIPE.damping),
  ],
  stacks: componentStacks("SwipeStack", slug, {
    react: {
      zh: "用 useMotionValue 存水平位移，useTransform 派生角度和后层位置，animate 结束后只轮转一次索引。",
      en: "Track x with useMotionValue, derive angles and layer positions with useTransform, and advance the index once when animate completes.",
    },
    vue: {
      zh: "用 ref 保存索引，computed 推导各层样式。清理未结束的逐帧动画。",
      en: "Track the index in a ref, compute the layer styles, and cancel unfinished animation frames on cleanup.",
    },
    vanilla: {
      zh: "在同一个按钮上捕获指针，用逐帧回调推进回弹，离场完成后更新卡面。",
      en: "Capture the pointer on a stable button, step the return spring per frame, and rotate content after exit.",
    },
    gsap: {
      zh: "用 quickSetter 更新拖动位置，gsap.ticker 计算回弹，gsap.to 完成离场。清理 ticker 和 tween。",
      en: "Use quickSetter for dragging, gsap.ticker for spring physics, and gsap.to for exit. Clean up the ticker and tween.",
    },
  }),
  sourcePath: "components/effects/SwipeStack.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "静止时最多显示三张，后层逐级缩小并下移。",
      "轻拖后停住再松手，顶卡回到中心，顺序不变。",
      "拖动达到距离阈值或短距离快甩达标时只切换一张。",
      "Escape、pointercancel 或意外丢失指针捕获会复位，不切换卡片。",
      "拖动结束不会触发第二次点击，纵向滑动仍能滚动网页。",
      "点击、Enter、空格或左右方向键都能换卡，读屏可获知当前卡片。",
      "开启 prefers-reduced-motion 后仍可换卡，跳过旋转、回弹和飞出。",
    ],
    en: [
      "At most three cards appear. Each deeper layer moves down and scales relative to the one above it.",
      "A short drag followed by a pause springs back without reordering.",
      "A long drag or a qualifying short flick advances exactly one card.",
      "Escape, pointercancel, or lost capture during a drag resets the card without advancing.",
      "A drag never triggers a second advance via click. Vertical page scrolling remains available.",
      "Click, Enter, Space, and arrow keys advance the stack. A status region announces the current card.",
      "With prefers-reduced-motion enabled, switching works without rotation, spring motion, or flying cards.",
    ],
  },
  previewWidth: 250,
  previewParams: { distance: 60, gap: 11 },
};
