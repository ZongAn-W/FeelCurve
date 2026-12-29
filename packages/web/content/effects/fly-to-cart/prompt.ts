import { componentPrompt } from "../shared/component-prompt";
import { flyToCartSpec } from "./spec";

export const buildFlyToCartPrompt = componentPrompt(flyToCartSpec, {
  geometry: {
    zh: "商品卡位于舞台左侧，购物车位于右下角，飞行起点取卡片中心，终点取购物车图标中心，缩略图从 itemSize 缩到 40%。",
    en: "Place the product card on the left and the cart at lower right. Fly from the card center to the cart icon center, scaling the thumbnail from itemSize to 40%.",
  },
  behavior: [
    {
      zh: "点按时若购物车不在视口内，跳过飞行动画但仍只增加一次计数。",
      en: "If the cart is outside the viewport, skip the flight and still increment the count once.",
    },
    {
      zh: "按钮可用 Enter 和空格加购，计数变化通过 aria-live 播报。",
      en: "Buttons add to cart with Enter and Space, and aria-live announces the count change.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不固定页面坐标，也用真实元素边界计算起终点。示例只演示单个商品和本地计数，不实现结算。",
    en: "The demo uses live element bounds instead of hardcoded page coordinates. The demo covers one product and a local count without checkout.",
  },
});
