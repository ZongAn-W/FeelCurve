import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: floatingBokehSpec, instructions } = interactiveSpec({
  slug: "floating-bokeh",
  component: "FloatingBokeh",
  category: "layout",
  input: "playback",
  name: { zh: "漂浮光斑", en: "Floating Bokeh" },
  tagline: {
    zh: "光斑沿不同轨迹漂移，点按可定格",
    en: "Soft lights drift along distinct paths and freeze on tap",
  },
  description: {
    zh: "适用于登录背景和封面衬底。用不同相位的正弦和余弦驱动八个半透明光斑。",
    en: "Use this for sign-in backgrounds and cover backgrounds. Move eight translucent disks with sine and cosine at different phases.",
  },
  tags: ["bokeh", "background", "blur"],
  params: [
    slider("blur", "柔焦半径", "Soft focus", "px", 2, 18, 2, defaults.blur),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "用不同相位的正弦和余弦驱动八个半透明光斑。光斑延伸到圆角，保留虚化效果。舞台外围不另加描边。",
    en: "Move eight translucent disks with sine and cosine at different phases. Extend the blurred lights to the rounded corners. Leave the stage unframed.",
  },
  boundary: {
    zh: "光斑始终裁切在背景范围内，不遮挡暂停控件。",
    en: "Clip the disks inside the backdrop and keep the pause control clear.",
  },
});
