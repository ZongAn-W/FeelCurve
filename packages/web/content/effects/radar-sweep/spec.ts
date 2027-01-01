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
    zh: "扫过目标时亮点向外扩散。点按暂停并保留方位角，再点一次从原处继续。",
    en: "Targets pulse as the beam passes. Pause to hold the bearing and press again to resume.",
  },
  tags: ["timer", "scan", "loading"],
  params: [
    slider("beam", "光束角度", "Beam angle", "°", 20, 100, 10, defaults.beam),
    slider("period", "循环时长", "Cycle duration", "ms", 1200, 9600, 200, defaults.period),
  ],
  geometry: {
    zh: "一圈为 period 毫秒，按相邻帧的时间差累加角度。扫描过后按目标与光束的角差衰减亮度并扩大光圈。暂停和离屏时冻结角度，减少动态效果时每次前进 45°。",
    en: "Advance by frame delta with period milliseconds per revolution. Fade and expand each echo by angular distance behind the beam. Freeze offscreen or paused. Advance 45° per press with reduced motion.",
  },
  boundary: {
    zh: "每周期旋转 360°，暂停后角度不变。",
    en: "Each cycle turns 360° and pausing holds the angle.",
  },
});
