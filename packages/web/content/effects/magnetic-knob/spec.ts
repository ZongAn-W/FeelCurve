import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { magneticKnobDefaults } from "./constants";

const slug = "magnetic-knob";

export const magneticKnobSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "磁吸旋钮", en: "Magnetic Knob" },
  tagline: {
    zh: "沿刻度转动旋钮，松手时指针吸到最近一档",
    en: "Turn the dial and release to snap the pointer to the nearest tick",
  },
  description: {
    zh: "用旋钮选择增益档位。拖动时指针跟手，数字预览最近一档。调整刻度跨度可以改变相邻两档之间的转角。",
    en: "Set the gain in discrete steps. The pointer follows your drag while the number previews the nearest level. Adjust the sweep to change the angle between ticks.",
  },
  stageHint: {
    zh: "沿圆周转动，或用方向键逐档调整",
    en: "Drag around the dial or press an arrow key to move one level",
  },
  tags: ["knob", "dial", "detent", "磁吸换挡", "旋转"],
  params: [
    slider("arc", "刻度跨度", "Dial sweep", "°", 180, 300, 10, magneticKnobDefaults.arc),
    slider("snapMs", "吸附时长", "Snap duration", "ms", 0, 400, 20, magneticKnobDefaults.snapMs),
  ],
  stacks: componentStacks("MagneticKnob", slug, {
    react: {
      zh: "用 ref 记录前一角度和指针编号，松手才调用 onChange。",
      en: "Store the previous angle and pointer ID in a ref and call onChange on release.",
    },
    vue: {
      zh: "用 computed 计算最近一档，松手更新绑定值。",
      en: "Compute the nearest level and update the bound value on release.",
    },
    vanilla: {
      zh: "按实例读取圆心坐标，只旋转指针。",
      en: "Measure each dial center separately and rotate only the needle.",
    },
    gsap: {
      zh: "拖动时直接设置角度，松手补间到目标角。",
      en: "Set rotation directly while dragging and tween to the target on release.",
    },
  }),
  sourcePath: "components/effects/MagneticKnob.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "初始为第 6 档，指针朝上，左右各有 6 档。",
      "顺时针转过两格松手到第 8 档，逆时针两格回到第 6 档。",
      "从两边经过底部时停在相应边界，不能从 12 跳到 0。",
      "拖动时预览，松手确认一次，Escape、失焦或取消指针后恢复原档。",
      "焦点可见，方向键调一档，Home 和 End 直达 0 和 12。",
      "读屏能获取档位和名称，触屏在旋钮外仍可滚动页面。",
      "改变跨度后各档均匀分布，开启 prefers-reduced-motion 时立即吸附。",
    ],
    en: [
      "Start at level 6 with the pointer upright and six levels on each side.",
      "Move two ticks clockwise to reach 8 and two back to return to 6.",
      "Crossing the bottom holds the corresponding limit without jumping from 12 to 0.",
      "Preview while dragging and commit once on release. Escape, blur, or a canceled pointer restores the previous level.",
      "Show focus. Arrows move one level and Home and End select 0 and 12.",
      "Expose the name and level to screen readers and preserve scrolling outside the dial.",
      "Changing the sweep keeps ticks evenly spaced. Snap immediately with prefers-reduced-motion.",
    ],
  },
};
