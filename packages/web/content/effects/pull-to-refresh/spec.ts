import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { pullToRefreshDefaults } from "./constants";

const slug = "pull-to-refresh";

export const pullToRefreshSpec: EffectSpec = {
  slug,
  status: "live",
  category: "scroll",
  name: { zh: "下拉刷新", en: "Pull to Refresh" },
  tagline: {
    zh: "在列表顶部下拉，箭头翻转后松手刷新",
    en: "Pull at the top of the list and release when the arrow flips to refresh",
  },
  description: {
    zh: "适合消息列表和动态。拉到一半可以推回去，松手后只发起一次更新。刷新完成时，箭头变成对勾。",
    en: "Update a feed or inbox. Push back up to cancel before releasing. A single refresh runs on release and a check mark confirms the update.",
  },
  stageHint: {
    zh: "在列表顶部向下拉，或按刷新按钮",
    en: "Pull down at the top of the list or use the refresh button",
  },
  tags: ["list", "refresh", "feed", "scroll", "滚动", "果冻拉环", "列表"],
  params: [
    slider(
      "threshold",
      "触发距离",
      "Pull threshold",
      "px",
      32,
      112,
      8,
      pullToRefreshDefaults.threshold,
    ),
    slider(
      "returnMs",
      "复位时长",
      "Return duration",
      "ms",
      0,
      480,
      20,
      pullToRefreshDefaults.returnMs,
    ),
  ],
  stacks: componentStacks("PullToRefresh", slug, {
    react: {
      zh: "用 ref 锁定请求，向异步回调传入 AbortSignal。",
      en: "Guard requests with a ref and pass an AbortSignal to the async callback.",
    },
    vue: {
      zh: "用 ref 保存刷新状态，卸载时取消请求。",
      en: "Use a ref for refresh state and abort on unmount.",
    },
    vanilla: {
      zh: "给列表绑定滚动与指针事件，销毁时解除绑定。",
      en: "Bind scroll and pointer events to the list and remove them on teardown.",
    },
    gsap: {
      zh: "只对列表位移做补间，异步任务独立完成。",
      en: "Tween only the list offset and let the async task finish independently.",
    },
  }),
  sourcePath: "components/effects/PullToRefresh.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "列表滚动后下拉只滚动内容，回到顶部后下一次下拉才可刷新。",
      "比触发距离少 1px 松手不刷新，刚好达到时松手刷新一次。",
      "越线后推回、按 Escape、失焦或丢失指针捕获均不刷新。",
      "刷新期间再次拖动或按按钮不会发起第二次请求。",
      "按钮有可见焦点，Enter 和空格可刷新，读屏能听到成功或失败状态。",
      "失败后能重试，卸载时取消请求，迟到的响应不改界面。",
      "复位按设定时长完成，开启 prefers-reduced-motion 时立即归位。",
    ],
    en: [
      "A pull inside a scrolled list only scrolls. A new pull at the top can refresh.",
      "Release 1px short to cancel or exactly at the threshold to refresh once.",
      "Retreating, Escape, blur, and lost capture all cancel the pull.",
      "Repeated pulls and button presses cannot start a second pending request.",
      "The button shows focus, works with Enter and Space, and announces success or failure.",
      "Retry after failure. Abort on unmount and ignore late responses.",
      "Reset over the configured duration or immediately with prefers-reduced-motion.",
    ],
  },
};
