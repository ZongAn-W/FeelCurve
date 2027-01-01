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
    zh: "适用于相片切换和海报揭晓。沙丘逐格散开，露出夜湖。再次点按可恢复原图。",
    en: "Use this for photo transitions and poster reveals. Scatter the dunes to reveal a night lake. Tap again to restore the original image.",
  },
  tags: ["dissolve", "mosaic", "photo"],
  params: [
    slider("spread", "扩散距离", "Scatter distance", "px", 12, 60, 6, defaults.spread),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "前景分成 12 列 8 行，按格子位置错开扩散。碎片由左上向右下依次完全淡出，露出第二幅图。反向时按相反顺序归位，结束后显示一整张图以消除接缝。",
    en: "Split the foreground into 12 columns and eight rows. Stagger the scatter from top left to bottom right, fading every tile completely to reveal the second image. Reverse the order to reassemble, then display the full image to remove seams.",
  },
  boundary: {
    zh: "中途反向沿原路径返回，拼合后不留缝隙。",
    en: "Reverse in place and leave no seams once assembled.",
  },
});
