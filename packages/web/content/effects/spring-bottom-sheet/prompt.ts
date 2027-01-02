import { componentPrompt } from "../shared/component-prompt";
import { springBottomSheetSpec } from "./spec";

export const buildSpringBottomSheetPrompt = componentPrompt(springBottomSheetSpec, {
  geometry: {
    zh: "抽屉展开时占舞台高度的 70%，收起时保留把手和标题。把手在顶部居中，按 snapCount 设置等距档位。移除地图和抽屉外线，保留抓手与定位点白边。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Expand the sheet to 70% of the stage height. Keep the centered handle and title visible when collapsed. Space snapCount stops evenly along the track. Separate the sheet with a soft shadow and retain the handle and white map marker rim. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "拖动中按 Escape 或指针离开舞台时，抽屉回到起始档位。",
      en: "Escape or leaving the stage mid-drag returns the sheet to its starting stop.",
    },
    {
      zh: "聚焦把手后可用上下方向键切换档位，并把当前档位写入可见文本。",
      en: "Focus the handle to change stops with the up and down arrow keys, and expose the current stop as visible text.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不实现后台数据刷新，也不拦截面板外的点击。示例只演示三档以内的面板移动，内部列表由调用方提供。",
    en: "The demo does not fetch data or block clicks outside the panel. The demo covers panel movement with up to three stops. The host app supplies any inner list.",
  },
});
