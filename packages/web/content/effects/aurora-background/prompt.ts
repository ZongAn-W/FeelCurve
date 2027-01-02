import { componentPrompt } from "../shared/component-prompt";
import { auroraBackgroundSpec } from "./spec";

export const buildAuroraBackgroundPrompt = componentPrompt(auroraBackgroundSpec, {
  geometry: {
    zh: "画布宽 100%、高约 200px，bands 条光带按高度百分比交错排布，每条使用不同相位，拖动角度限制在上下各 18°。天空与山脊直接裁切，保留倾角读数。舞台外围不另加描边。",
    en: "The canvas spans the stage at about 200px tall. Stack bands using the height percentage with staggered phases, and clamp drag tilt to plus or minus 18 degrees. Clip the sky and mountains directly and preserve the tilt reading. Leave the stage unframed.",
  },
  behavior: [
    {
      zh: "拖动中按 Escape 或触发 pointercancel 时，倾角回到拖动前的值。",
      en: "Escape or pointercancel during a drag restores the previous tilt.",
    },
    {
      zh: "聚焦舞台后用左右方向键调整倾角，并在文字中显示当前角度。",
      en: "Focus the stage and tilt it with the left and right arrow keys while showing the current angle.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不重建画布纹理，只更新光带的相位与倾角。示例不含前景标题，仅演示光带层。",
    en: "The demo updates band phase and tilt without rebuilding canvas textures. The demo shows the light layer only and includes no headline.",
  },
});
