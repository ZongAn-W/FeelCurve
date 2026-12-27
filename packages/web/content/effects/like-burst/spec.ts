import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { BURST } from "./constants";

const slug = "like-burst";

export const likeBurstSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "点赞粒子爆发", en: "Like Burst" },
  tagline: {
    zh: "点亮爱心，彩色粒子向外散开，再点一次取消点赞",
    en: "Press the heart to send particles outward and press again to unlike",
  },
  description: {
    zh: "适用于帖子和作品收藏。爱心先收紧再弹起，长短两圈粒子交错散开。点赞状态和计数即时更新，无需等动画播完。",
    en: "A reaction for posts and galleries. The heart contracts and springs back while alternating short and long particle trails spread outward. The count updates on the same click.",
  },
  stageHint: {
    zh: "点击爱心或按空格点赞，再按一次取消",
    en: "Click the heart or press Space to like. Press again to undo.",
  },
  tags: ["reaction", "heart", "like", "particles", "爱心", "粒子"],
  params: [
    slider("count", "粒子数量", "Particles", "", 4, 36, 2, BURST.count),
    slider("radius", "扩散半径", "Burst radius", "px", 44, 128, 2, BURST.radius),
    slider("bounce", "弹跳峰值", "Peak scale", "×", 1, 1.8, 0.05, BURST.bounce),
    slider("duration", "动画时长", "Duration", "ms", 240, 1200, 20, BURST.duration),
  ],
  stacks: componentStacks("LikeBurst", slug, {
    react: {
      zh: "用受控 liked 和 onChange 切换状态，motion.svg 和 motion.span 播放关键帧，结束后卸载粒子层。",
      en: "Use controlled liked and onChange props. Animate motion.svg and motion.span keyframes, then unmount the particle layer.",
    },
    vue: {
      zh: "用 v-model 管理点赞值，v-for 渲染粒子，调用元素的 animate() 并在结束后移除。",
      en: "Use v-model for the like state and v-for for particles. Call animate() on the elements and remove them on completion.",
    },
    vanilla: {
      zh: "绑定一次 click。用 Web Animations API 创建关键帧，保存动画句柄供取消和清理。",
      en: "Bind click once. Create keyframes with the Web Animations API and retain handles for cancellation and cleanup.",
    },
    gsap: {
      zh: "用 gsap.timeline 同时驱动爱心和粒子，取消时 kill 并重置 scale。",
      en: "Run the heart and particles in a shared gsap.timeline. Kill it on cancellation and reset scale.",
    },
  }),
  sourcePath: "components/effects/LikeBurst.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "初次渲染没有粒子，只有从未点赞切到已点赞时播放。",
      "粒子数量等于 count，相邻粒子的夹角为 360° / count。",
      "长轨迹到达 radius，短轨迹到达 0.76 × radius。",
      "爱心达到设定倍率后恢复原尺寸，按钮外框不变。",
      "连续点击可立即取消，结束后没有残留粒子节点。",
      "点击、Enter 和空格都能切换 aria-pressed，计数只更新一次。",
      "开启 prefers-reduced-motion 时只切换填色和计数。",
    ],
    en: [
      "No particles appear on mount. Only a change from unliked to liked starts a burst.",
      "Exactly count particles appear at 360° / count intervals.",
      "Long paths reach radius and short paths reach 0.76 × radius.",
      "The heart reaches the peak scale and returns to its original size without resizing the button.",
      "A second click cancels immediately. No particle elements remain after completion.",
      "Click, Enter, and Space toggle aria-pressed and update the count exactly once.",
      "With prefers-reduced-motion enabled, only the fill and count change.",
    ],
  },
  previewWidth: 250,
  previewParams: { radius: 76 },
};
