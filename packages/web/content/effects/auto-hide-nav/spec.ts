import { pendingVerification, slider } from "../shared/component-stacks";
import { scrollBounds, scrollHint, scrollStacks } from "../shared/scroll";
import type { EffectSpec } from "../types";
import { autoHideNavDefaults } from "./constants";

const slug = "auto-hide-nav";

export const autoHideNavSpec: EffectSpec = {
  slug,
  status: "live",
  category: "scroll",
  name: { zh: "隐藏式导航栏", en: "Auto-Hide Navigation" },
  tagline: {
    zh: "向下滚动收起导航栏，往回滚动让它重新出现",
    en: "Scroll down to hide the navigation bar and back up to reveal it",
  },
  description: {
    zh: "适合长列表和阅读页。调高触发距离可以忽略轻微的滚动，收起和显示的时长可以分开设置。",
    en: "For long lists and articles. Increase the threshold to ignore small movements and set separate durations for hiding and showing the bar.",
  },
  stageHint: scrollHint,
  tags: ["scroll", "滚动", "navigation", "header", "吸顶", "方向"],
  params: [
    slider("threshold", "触发距离", "Threshold", "px", 5, 120, 5, autoHideNavDefaults.threshold),
    slider("hideMs", "收起时长", "Hide duration", "ms", 0, 600, 10, autoHideNavDefaults.hideMs),
    slider("showMs", "显示时长", "Show duration", "ms", 0, 600, 10, autoHideNavDefaults.showMs),
  ],
  stacks: scrollStacks("AutoHideNav", slug),
  sourcePath: "components/effects/AutoHideNav.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "顶部始终显示导航，越界回弹不触发隐藏。",
      "连续小幅下滚累计达到阈值才收起。",
      "反向上滚达到阈值后重新显示。",
      "收起和显示各用对应时长，列表位置不跳动。",
      "Tab 进入导航时立即显示，焦点仍在其中时不收起。",
      scrollBounds.zh,
      "开启 prefers-reduced-motion 后导航保持可见，列表仍可滚动。",
    ],
    en: [
      "The bar stays visible at the top, including during overscroll.",
      "Small downward steps hide the bar only after reaching the threshold.",
      "Scrolling back up by the threshold reveals the bar.",
      "Each direction uses its own duration without shifting list content.",
      "Tabbing into the bar reveals it immediately and focus keeps it visible.",
      scrollBounds.en,
      "With prefers-reduced-motion, keep the bar visible and the list scrollable.",
    ],
  },
  previewWidth: 300,
};
