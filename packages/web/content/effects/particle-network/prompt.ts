import { componentPrompt } from "../shared/component-prompt";
import { particleNetworkSpec } from "./spec";

export const buildParticleNetworkPrompt = componentPrompt(particleNetworkSpec, {
  geometry: {
    zh: "画布占舞台宽度，高 200px，粒子半径 2.3px，速度按 speed 缩放，超出边界时从对侧进入。",
    en: "Fill the stage width at 200px tall with 2.3px particle radii. Scale velocity by speed and wrap particles at the edges.",
  },
  behavior: [
    {
      zh: "指针离开画布后粒子恢复自由漂移，不留下临时连线。",
      en: "When the pointer leaves, particles resume free drift with no temporary links left behind.",
    },
    {
      zh: "画布不进入 Tab 顺序并提供静态文字说明，旁边的暂停按钮可用键盘操作。",
      en: "Keep the canvas out of the tab order with a static description, and make the nearby pause button keyboard accessible.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不使用空间分区库，每帧只检查一次粒子对，避免重复连线。示例只演示运动与连线，不表示真实网络状态。",
    en: "The demo uses no spatial index, checks each pair once per frame, and draws a link only once. The demo visualizes motion and connections only, not real network state.",
  },
});
