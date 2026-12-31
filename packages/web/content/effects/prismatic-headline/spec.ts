import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: prismaticHeadlineSpec, instructions } = interactiveSpec({
  slug: "prismatic-headline",
  component: "PrismaticHeadline",
  category: "text",
  input: "button",
  name: { zh: "棱镜流体标题", en: "Prismatic Headline" },
  tagline: {
    zh: "划过标题，彩色流纹沿笔画铺开再褪去",
    en: "Sweep across the headline to fill the letters with fading ribbons of color",
  },
  description: {
    zh: "适合展览标题和音乐节海报。颜色只在笔画内流动，划得越快，留下的彩带越长。",
    en: "Add a trail of color to a festival poster or exhibition title. Faster strokes leave longer ribbons inside the letters.",
  },
  tags: ["text", "ink", "canvas"],
  params: [
    slider("radius", "上色半径", "Color radius", "px", 36, 120, 4, defaults.radius),
    slider("duration", "渐隐时长", "Fade duration", "ms", 400, 1800, 100, defaults.duration),
  ],
  geometry: {
    zh: "保留文字轮廓和底部样色。把弯曲色带裁到笔画内，按指针位置叠加径向遮罩，半径为 radius 像素，每个落点在 duration 毫秒内渐隐。回车或空格从左到右扫过一次。",
    en: "Keep the outline and a sample of color at the base. Clip curved bands to the glyphs. Add a radial mask of radius pixels at each pointer sample and fade each sample over duration milliseconds. Sweep once from left to right on Enter or Space.",
  },
  boundary: {
    zh: "颜色不溢出笔画。按 Escape、失焦或离屏后清除轨迹，最后一笔淡出后停止绘制。",
    en: "Keep color inside the glyphs. Clear the trail on Escape, blur, or exit from the viewport. Stop drawing after the last sample fades.",
  },
});
