import { componentPrompt } from "../shared/component-prompt";
import { likeBurstSpec } from "./spec";

export const buildLikeBurstPrompt = componentPrompt(likeBurstSpec, {
  geometry: {
    zh: "按钮用无边框的白色或炭灰色胶囊，点赞后底色转为玫瑰色，取消后复原。从爱心中心发射，θ = 2πi / count − π/2。偶数项 r = radius，奇数项 r = 0.76 × radius，位移为 (r cos θ, r sin θ)。爱心在 duration 的 0%、12%、36%、70%、100% 处缩放为 1、0.82、bounce、0.96、1。",
    en: "Use a borderless white or charcoal pill. Tint it rose on like and restore the original fill on unlike. Emit from the heart center at θ = 2πi / count − π/2. Use r = radius for even indices or 0.76 × radius for odd ones. Move by (r cos θ, r sin θ). Scale the heart through 1, 0.82, bounce, 0.96, and 1 at 0%, 12%, 36%, 70%, and 100% of duration.",
  },
  behavior: [
    {
      zh: "使用名称固定的原生切换按钮。点击同步更新 aria-pressed、计数和填色。仅点赞时播放，取消时立即清除动画。",
      en: "Use a named native toggle button with a stable label. Update aria-pressed, count, and fill together. Animate likes only and clear the animation immediately on unlike.",
    },
    {
      zh: "粒子绝对定位，标记 aria-hidden 和 pointer-events: none。最后 32% 的时间淡出，结束后移除。减少动态效果时跳过弹跳和粒子。",
      en: "Absolutely position particles with aria-hidden and pointer-events: none. Fade over the last 32% and remove them on completion. Skip the bounce and particles for reduced motion.",
    },
  ],
  avoid: {
    zh: "不要锁住按钮、重复绑定按键或让动画回调修改点赞状态。",
    en: "Do not lock the button, duplicate native key events, or change the like state in an animation callback.",
  },
});
