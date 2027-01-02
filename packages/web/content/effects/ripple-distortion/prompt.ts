import { componentPrompt } from "../shared/component-prompt";
import { rippleDistortionSpec } from "./spec";

export const buildRippleDistortionPrompt = componentPrompt(rippleDistortionSpec, {
  geometry: {
    zh: "舞台尺寸约 320×200px，使用圆角裁切。波纹以点击坐标为圆心扩散，最多同时存在 ripples 圈，每圈在约 1 秒内衰减到零。让水面渐变延伸到圆角裁切处。舞台外围不另加描边。",
    en: "Use a roughly 320×200px rounded stage. Ripples expand from the tap point, keep at most ripples active, and each fades to zero in about one second. Extend the water gradient to the rounded clipping edge. Leave the stage unframed.",
  },
  behavior: [
    {
      zh: "快速连续点按只保留最新的 ripples 圈，卸载时停止帧循环并释放画布。",
      en: "Rapid taps keep only the newest ripples, and unmounting stops the loop and releases the canvas.",
    },
    {
      zh: "画布保持可读的图片说明，底图在无脚本时仍显示，键盘不依赖画布操作。",
      en: "Give the canvas a readable image label, keep the still artwork visible without script, and do not rely on canvas keyboard input.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不创建 WebGL 上下文，二维绘制失败时显示静态封面。示例只用二维切片模拟折射，不读取真实高度或流体数据。",
    en: "The demo creates no WebGL context and falls back to a still cover if 2D drawing is unavailable. The demo simulates refraction with 2D slices and uses no real height or fluid data.",
  },
});
