import { componentPrompt } from "../shared/component-prompt";
import { pullToRefreshSpec } from "./spec";

export const buildPullToRefreshPrompt = componentPrompt(pullToRefreshSpec, {
  geometry: {
    zh: "在可滚动列表上方放状态箭头和刷新按钮。只在 scrollTop ≤ 0 时记录主指针起点。下拉距离 d 按实际像素计算，列表下移 min(62, 0.55 × max(0, d)) 像素。列表按间距分行，刷新键用灰底，保留进度环。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Place a status arrow and refresh button above a scrollable list. Start a primary pull only at scrollTop ≤ 0. Measure travel d in pixels and move the list down by min(62, 0.55 × max(0, d)) pixels. Space out rows, use a gray refresh key, and retain the progress ring. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "达到 threshold 时翻转箭头。松手再检查最终距离，达标才调用异步 onRefresh。用 aria-busy 和 role=status 显示进度、对勾或错误，按 returnMs 毫秒复位。",
      en: "Flip the arrow at threshold. Recheck the final distance on release before calling async onRefresh. Use aria-busy and role=status for progress, success, or failure. Return over returnMs milliseconds.",
    },
  ],
  avoid: {
    zh: "不要拦截向上滑动，不要用动画结束事件判断请求成功。",
    en: "Preserve upward swipes and never infer request success from an animation ending.",
  },
});
