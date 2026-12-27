import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { elasticSliderDefaults } from "./constants";

const slug = "elastic-slider";

export const elasticSliderSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "弹性滑块", en: "Elastic Slider" },
  tagline: {
    zh: "拖过端点，轨道继续伸长，松手后弹回",
    en: "Drag past either end to stretch the track and release to let it spring back",
  },
  description: {
    zh: "用它调节音量或亮度。拉得越远，轨道伸长得越慢，读数始终在 0% 到 100% 之间。",
    en: "Adjust volume or brightness. The track resists longer pulls while the value stays between 0% and 100%.",
  },
  stageHint: {
    zh: "把滑块拖过任一端，或用方向键调整音量",
    en: "Drag past either end or use the arrow keys to change the volume",
  },
  tags: ["slider", "volume", "overscroll", "橡皮筋", "音量"],
  params: [
    slider("stretch", "最大拉伸", "Maximum stretch", "px", 8, 32, 4, elasticSliderDefaults.stretch),
    slider(
      "returnMs",
      "回弹时长",
      "Return duration",
      "ms",
      0,
      600,
      20,
      elasticSliderDefaults.returnMs,
    ),
  ],
  stacks: componentStacks("ElasticSlider", slug, {
    react: {
      zh: "用 ref 测量固定轨道，用局部状态预览受控值。",
      en: "Measure the fixed rail with a ref and preview the controlled value locally.",
    },
    vue: {
      zh: "用 computed 计算轨道位移，松手时更新 v-model。",
      en: "Compute the offset with computed and update v-model on release.",
    },
    vanilla: {
      zh: "保留原生范围输入，用样式调整内轨两端。",
      en: "Keep the range input and style both ends of the inner track.",
    },
    gsap: {
      zh: "拖动时停止补间，松手时将偏移补间到零。",
      en: "Kill the tween on press and tween the offset to zero on release.",
    },
  }),
  sourcePath: "components/effects/ElasticSlider.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "初始音量为 50%，拖到两端分别显示 0% 和 100%。",
      "拖过左端或右端 1px 时轨道伸长，数值不越界。",
      "越界 40px 时伸长最大拉伸量的一半，反向拖回时不残留偏移。",
      "松手只确认一次，按 Escape、失焦或指针取消时保留原值。",
      "Tab 聚焦时轮廓可见，方向键每次调整 1%，Home 和 End 可到两端。",
      "触屏横拖调节，纵向滑动可滚动页面。读屏能获取音量和百分比。",
      "回弹采用设定时长，时长为 0 或开启 prefers-reduced-motion 时立即复位。",
    ],
    en: [
      "Start at 50%. The ends read 0% and 100%.",
      "Drag 1px beyond either end. The rail stretches but the value stays in bounds.",
      "At 40px past an end the extension is half the maximum. Drag back inside to clear it.",
      "Commit once on release. Escape, blur, and pointer cancellation preserve the original value.",
      "Focus is visible. Arrows move 1%, and Home and End reach the limits.",
      "Horizontal touch drags adjust volume. Vertical swipes scroll. Expose the label and percentage to screen readers.",
      "Use the chosen return duration. Reset instantly at zero or with prefers-reduced-motion.",
    ],
  },
};
