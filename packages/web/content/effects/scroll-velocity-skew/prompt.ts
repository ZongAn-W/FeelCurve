import { componentPrompt } from "../shared/component-prompt";
import { scrollVelocitySkewSpec } from "./spec";

export const buildScrollVelocitySkewPrompt = componentPrompt(scrollVelocitySkewSpec, {
  geometry: {
    zh: "面板约 320×170px，包含 items 行 52px 高的条目，行间留 6px，倾斜以每行中心为原点，最大角度为 maxSkew，滚动速度每帧按 damping 衰减。",
    en: "Use a 320×170px panel with items rows 52px tall and 6px gaps. Tilt around each row's center up to maxSkew degrees and decay velocity by damping each frame.",
  },
  behavior: [
    {
      zh: "滚回顶部或底部后倾斜归零，快速反向滚动时从当前角度平滑转向，不突跳。",
      en: "At either end tilt reaches zero, and reversing direction turns smoothly from the current angle without a jump.",
    },
    {
      zh: "滚动面板可聚焦，方向键与 PageDown 可滚动，Home 与 End 到首尾，键盘滚动同样触发倾斜后回正。",
      en: "Make the panel focusable, support arrow keys, PageDown, Home, and End, and let keyboard scrolling trigger the same tilt and settle.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不改变行高与滚动容器尺寸，也不在倾斜时触发布局重排。示例只倾斜内嵌滚动面板中的行，不旋转整个页面。",
    en: "The demo never changes row height or scroller size and triggers no reflow for tilt. The demo tilts rows inside its scroll panel only and never rotates the page.",
  },
});
