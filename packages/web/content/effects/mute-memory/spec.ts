import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: muteMemorySpec, instructions } = interactiveSpec({
  slug: "mute-memory",
  component: "MuteMemory",
  category: "pointer",
  input: "range",
  name: { zh: "静音记忆滑杆", en: "Volume Memory" },
  tagline: {
    zh: "调节音量后静音，再点恢复上次音量",
    en: "Set the volume, mute it, and tap again to restore it",
  },
  description: {
    zh: "适用于播放器音量和通话设置。独立保存静音标记和音量，按有效音量显示波纹。",
    en: "Use this for player volume and call settings. Keep mute separate from volume and scale waves by audible level.",
  },
  tags: ["button", "audio", "mute"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "独立保存静音标记和音量，按有效音量显示波纹。",
    en: "Keep mute separate from volume and scale waves by audible level.",
  },
  boundary: {
    zh: "设为 60% 后静音再恢复仍为 60%。",
    en: "Muting and restoring 60% returns to 60%.",
  },
});
