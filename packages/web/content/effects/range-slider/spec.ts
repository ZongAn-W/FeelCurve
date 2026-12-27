import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { rangeSliderDefaults } from "./constants";

const slug = "range-slider";

export const rangeSliderSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "双环区间", en: "Range Slider" },
  tagline: {
    zh: "拖动两个圆环，选中区间和两端价格同步变化",
    en: "Drag either ring to update the highlighted range and price limits",
  },
  description: {
    zh: "用两个手柄筛选价格。每个手柄都能单独聚焦，拖到最小间距时停下，另一端保持原位。",
    en: "Filter prices with two independently focusable handles. Each stops at the minimum gap without moving the other.",
  },
  stageHint: {
    zh: "拖动任一圆环，或用 Tab 切换上下限后按方向键",
    en: "Drag either ring or press Tab to choose a limit and adjust it with the arrow keys",
  },
  tags: ["slider", "price", "range", "双头滑块", "价格", "区间滑块"],
  params: [
    slider("minGap", "最小间距", "Minimum gap", "", 120, 360, 60, rangeSliderDefaults.minGap),
    slider("step", "价格步长", "Price step", "", 10, 50, 10, rangeSliderDefaults.step),
  ],
  stacks: componentStacks("RangeSlider", slug, {
    react: {
      zh: "用受控元组保存价格，拖动时只更新局部预览。",
      en: "Use a controlled pair of prices with local drag previews.",
    },
    vue: {
      zh: "用 computed 派生两端的可用范围，松手更新 v-model。",
      en: "Compute limits for each thumb and update v-model on release.",
    },
    vanilla: {
      zh: "分别监听两个 range 输入，更新时保留焦点。",
      en: "Listen to each range input separately and preserve focus during updates.",
    },
    gsap: {
      zh: "拖动时直接定位手柄，聚焦时只缩放圆环。",
      en: "Position handles directly on drag and scale only the focused ring.",
    },
  }),
  sourcePath: "components/effects/RangeSlider.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "初始范围为 300 到 900，选中部分和两端显示一致。",
      "拖动任一端都按步长吸附，另一端不动。",
      "两端不交叉，最小间距落在两格之间时向上取整到整格。",
      "松手确认，按 Escape、失焦或收到 pointercancel 后两端回到原值。",
      "Tab 依次聚焦上下限，方向键调整一步，Home 和 End 遵守当前边界。",
      "两个输入分别提供名称和带货币符号的值，焦点轮廓可见。",
      "纵向滑动可滚动页面，开启 prefers-reduced-motion 时聚焦不播放缩放动画。",
    ],
    en: [
      "Start at 300 to 900 with the highlighted segment aligned to both labels.",
      "Drag either end to snap to a step without moving the other end.",
      "Handles never cross. Round a fractional minimum gap up to a whole step.",
      "Commit on release. Escape, blur, and pointercancel restore both values.",
      "Tab visits both limits. Arrows move one step and Home and End respect the current bounds.",
      "Give each input a distinct name, a value with currency, and a visible focus outline.",
      "Vertical swipes scroll the page. Skip focus animation with prefers-reduced-motion.",
    ],
  },
};
