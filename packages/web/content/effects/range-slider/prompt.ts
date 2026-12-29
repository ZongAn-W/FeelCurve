import { componentPrompt } from "../shared/component-prompt";
import { rangeSliderSpec } from "./spec";

export const buildRangeSliderPrompt = componentPrompt(rangeSliderSpec, {
  geometry: {
    zh: "价格范围为 0 到 1200。令 g = ceil(minGap / step) × step。价格按 round(x / 轨道宽度 × 1200 / step) × step 吸附。下限最多为上限减 g，上限至少为下限加 g。",
    en: "Use prices from 0 to 1200. Set g = ceil(minGap / step) × step. Snap to round(x / railWidth × 1200 / step) × step. Cap the lower price at high minus g and floor the upper price at low plus g.",
  },
  behavior: [
    {
      zh: "用两个原生 range 输入，动态设置 min、max 和 aria-valuetext。按下时选最近一端并捕获主指针，保留 pan-y。松手前只预览，取消或丢失捕获时撤销。",
      en: "Use two native range inputs with dynamic min, max, and aria-valuetext. Capture the nearest handle on primary press and keep pan-y. Preview until release and revert on cancellation or lost capture.",
    },
  ],
  avoid: {
    zh: "不要交换手柄身份或改变 Tab 顺序。",
    en: "Never swap handle identities or change the tab order.",
  },
});
