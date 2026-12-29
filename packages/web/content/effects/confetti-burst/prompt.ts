import { componentPrompt } from "../shared/component-prompt";
import { confettiBurstSpec } from "./spec";

export const buildConfettiBurstPrompt = componentPrompt(confettiBurstSpec, {
  geometry: {
    zh: "画布约 320×180px，发射点在按钮上方中心，纸片宽 6px 高 10px，初速度范围受 spread 影响，重力约 420px/s²，纸片边旋转边淡出。",
    en: "Use a 320×180px canvas with launch at the center above the button. Pieces are 6×10px, initial horizontal speed scales with spread, gravity is about 420px/s², and pieces rotate while fading.",
  },
  behavior: [
    {
      zh: "连续快速点按会合并发射批次，同时存活纸片不超过 count，卸载或离开视口时停止帧循环。",
      en: "Rapid presses merge bursts, living pieces never exceed count, and the loop stops on unmount or when offscreen.",
    },
    {
      zh: "按钮保持原生可聚焦，Enter 和空格都能触发，彩纸画布标记 aria-hidden 并由状态文字说明已发射。",
      en: "Keep the button focusable with Enter and Space, mark the canvas aria-hidden, and confirm the burst through a status label.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不引入物理引擎，也不在每帧创建新的离屏画布。示例彩纸只出现在舞台画布内，不覆盖整个页面。",
    en: "The demo adds no physics engine and creates no offscreen canvas per frame. The demo confines confetti to its stage canvas and does not cover the page.",
  },
});
