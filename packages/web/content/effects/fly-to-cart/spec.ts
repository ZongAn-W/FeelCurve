import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const flyToCartSpec: EffectSpec = {
  slug: "fly-to-cart",
  status: "live",
  category: "pointer",
  name: {
  zh: "购物车飞入",
  en: "Fly to Cart",
},
  tagline: {
  zh: "点按商品卡片，小缩略图沿弧线飞进右下角购物车",
  en: "Press a product card to send a thumbnail along an arc into the cart at lower right",
},
  stageHint: {
  zh: "点按商品卡上的加入购物车",
  en: "Press add to cart on the product card",
},
  description: {
  zh: "用于商品列表的加购反馈。临时图层从卡片位置出发，沿抬高的弧线缩小飞向购物车，落点后计数加一并移除图层。",
  en: "For add-to-cart feedback in product lists. A temporary layer leaves the card, arcs upward while shrinking into the cart, then increments the count and unmounts.",
},
  tags: ["cart", "motion", "commerce", "layout"],
  params: [
    slider("flyMs", "飞行时长", "Flight duration", "ms", 400, 1200, 20, 700),
    slider("lift", "弧线高度", "Arc height", "px", 30, 110, 5, 70),
    slider("itemSize", "缩略图尺寸", "Thumbnail size", "px", 8, 20, 2, 12),
  ],
  stacks: interactionStacks("FlyToCart", "fly-to-cart", {
    zh: "按钮可用 Enter 和空格加购，计数变化通过 aria-live 播报。点按时若购物车不在视口内，跳过飞行动画但仍只增加一次计数。",
    en: "Buttons add to cart with Enter and Space, and aria-live announces the count change. If the cart is outside the viewport, skip the flight and still increment the count once.",
  }),
  sourcePath: "components/effects/FlyToCart.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按商品卡上的加入购物车，缩略图沿向上弧线飞入购物车，到达后计数加一并移除临时节点。",
      "点按时若购物车不在视口内，跳过飞行动画但仍只增加一次计数。",
      "按钮可用 Enter 和空格加购，计数变化通过 aria-live 播报。",
      "把 flyMs 设为 400ms 连续点按三次，三个临时缩略图不重叠残留且计数为三。",
      "点按商品卡上的加入购物车后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，缩略图沿向上弧线飞入购物车，到达后计数加一并移除临时节点。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press add to cart on the product card: a thumbnail arcs upward into the cart, increments the count on arrival, and removes its temporary node.",
      "If the cart is outside the viewport, skip the flight and still increment the count once.",
      "Buttons add to cart with Enter and Space, and aria-live announces the count change.",
      "At a 400ms flight, three rapid presses leave no stray thumbnails and produce a count of three.",
      "Repeat the action quickly after press add to cart on the product card. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and a thumbnail arcs upward into the cart, increments the count on arrival, and removes its temporary node.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
