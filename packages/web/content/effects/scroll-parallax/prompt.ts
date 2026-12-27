import { componentPrompt } from "../shared/component-prompt";
import { progressRule, scrollBounds } from "../shared/scroll";
import { scrollParallaxSpec } from "./spec";

export const buildScrollParallaxPrompt = componentPrompt(scrollParallaxSpec, {
  geometry: {
    zh: "目标位移 d = travel × p。lag 为 0 时直接到位，否则每帧按 1 - exp(-Δms / lag) 逼近 d，误差小于 0.05px 时停下。远景向上移动当前位移的 1 / ratio，近景移动全程，中间层按深度线性插值。",
    en: "Target d = travel × p. Snap if lag is zero. Otherwise approach d by 1 - exp(-Δms / lag) per frame and stop within 0.05px. Move the far layer up by 1 / ratio of the current offset and the near layer by the full offset. Interpolate speeds by depth.",
  },
  behavior: [progressRule, scrollBounds, {
    zh: "下方预留足够图像，裁切溢出。装饰图层对读屏隐藏，为整幅图提供一个名称。",
    en: "Extend artwork below the viewport and clip overflow. Hide decorative layers from screen readers and label the scene once.",
  }],
  avoid: {
    zh: "不要叠加多个逐帧回调，静止和卸载时停止更新。",
    en: "Avoid overlapping frame loops. Stop updates at rest and on unmount.",
  },
});
