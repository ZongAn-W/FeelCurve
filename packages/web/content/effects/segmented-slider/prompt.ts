import { componentPrompt } from "../shared/component-prompt";
import { segmentedSliderSpec } from "./spec";

export const buildSegmentedSliderPrompt = componentPrompt(segmentedSliderSpec, {
  geometry: {
    zh: "轨道不加边框，浅色用白底和深青色滑块，深色用炭灰底和薄荷色滑块。轨道占满舞台宽度，等高为 height 的圆角滑块，轨道等分为 segments 段，滑块宽为单段宽度减 4px，松手后中心吸附到最近分段中心。",
    en: "Use a borderless white track with a deep teal knob in light mode and a charcoal track with a mint knob in dark mode. Span the stage with a track whose rounded knob is height tall. Divide it into segments equal slots, make the knob 4px narrower than a slot, and snap its center to the nearest slot center on release.",
  },
  behavior: [
    {
      zh: "未移动就松手，或触发 pointercancel 与 Escape 时，滑块回到原分段中心且档位不变。",
      en: "Releasing without moving, pointercancel, or Escape returns the knob to its original center and keeps the level.",
    },
    {
      zh: "聚焦滑块后用左右方向键切换分段，Home 与 End 到首尾，aria-valuenow 同步档位。",
      en: "Focus the knob, switch with arrow keys and Home or End, and keep aria-valuenow in sync.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不使用滚动容器，也不允许滑块移到轨道外。示例只改变本地档位，不绑定真实设置项。",
    en: "The demo uses no scroll container and keeps the knob inside the track. The demo changes a local level and writes no real setting.",
  },
});
