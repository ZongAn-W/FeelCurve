import { componentPrompt } from "../shared/component-prompt";
import { cartUpdatesSpec } from "./spec";
export const buildCartUpdatesPrompt = componentPrompt(cartUpdatesSpec, {
  geometry: {
    zh: "两行单价分别为 12 和 8，各限 0–9 件。合计为数量与单价乘积之和，胶囊在 40px 和 width 间切换。数量轨道与商品分层，合计加大加粗。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Price two rows at 12 and 8, with 0–9 units each. Sum price times count and switch each capsule between 40px and width. Set quantity controls on a recessed track and enlarge the bold total. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "按 Enter 加一件，达到 9 时停用加号。",
      en: "Press Enter to add one. Disable plus at 9.",
    },
    {
      zh: "归零前把焦点移到同一行加号，保留行和单价。",
      en: "Move focus to the same plus before hiding minus. Keep the row and unit price.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "库存和结算金额仍需服务端确认。",
    en: "Confirm inventory and payment totals on the server.",
  },
});
