import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: radarSweepSpec, instructions } = interactiveSpec({
  slug: "radar-sweep",
  component: "RadarSweep",
  category: "layout",
  input: "playback",
  name: { zh: "雷达扫描", en: "Radar Sweep" },
  tagline: {
    zh: "点按暂停扫描，光束经过目标时亮点增强",
    en: "Tap to pause the sweep that lights each target as it passes",
  },
  description: {
    zh: "适用于附近搜索和设备发现。用周期进度计算转角，按目标与光束的角差衰减亮度。",
    en: "Use this for nearby search and device discovery. Derive rotation from cycle progress and fade each target by angular distance.",
  },
  tags: ["timer", "scan", "loading"],
  params: [
    slider("beam", "光束角度", "Beam angle", "°", 20, 100, 10, defaults.beam),
    slider("period", "循环时长", "Cycle duration", "ms", 1200, 9600, 200, defaults.period),
  ],
  geometry: {
    zh: "用周期进度计算转角，按目标与光束的角差衰减亮度。",
    en: "Derive rotation from cycle progress and fade each target by angular distance.",
  },
  boundary: {
    zh: "每周期旋转 360°，暂停后角度不变。",
    en: "Each cycle turns 360° and pausing holds the angle.",
  },
});
