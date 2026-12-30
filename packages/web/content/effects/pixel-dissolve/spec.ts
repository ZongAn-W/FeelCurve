import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: pixelDissolveSpec, instructions } = interactiveSpec({
  slug: "pixel-dissolve",
  component: "PixelDissolve",
  category: "layout",
  input: "button",
  name: { zh: "图片像素消散", en: "Pixel Dissolve" },
  tagline: {
    zh: "点按图片让像素块散开，再点一次拼回原图",
    en: "Tap to scatter the image into tiles and tap again to rebuild it",
  },
  description: {
    zh: "适用于相片切换和海报揭晓。把同一张图分成 12 列 8 行，按格子编号固定扩散方向。",
    en: "Use this for photo transitions and poster reveals. Split one image into 12 columns and eight rows with a fixed direction per cell.",
  },
  tags: ["dissolve", "mosaic", "photo"],
  params: [
    slider("spread", "扩散距离", "Scatter distance", "px", 12, 60, 6, defaults.spread),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "把同一张图分成 12 列 8 行，按格子编号固定扩散方向。",
    en: "Split one image into 12 columns and eight rows with a fixed direction per cell.",
  },
  boundary: {
    zh: "中途反向沿原路径返回，拼合后不留缝隙。",
    en: "Reverse in place and leave no seams once assembled.",
  },
});
