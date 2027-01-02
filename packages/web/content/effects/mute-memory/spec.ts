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
    zh: "静音时保留音量位置，点恢复让声波重新展开",
    en: "Mute to keep a volume marker and restore to expand the waveform",
  },
  description: {
    zh: "播放器静音后声波收拢，轨道保留上次音量的位置和数值。点恢复或拖动滑块继续调节。",
    en: "Muting folds the waveform while keeping the last volume and position visible. Restore it or drag to set a new level.",
  },
  tags: ["button", "audio", "mute"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("stagger", "声波间隔", "Wave delay", "ms", 0, 120, 10, defaults.stagger),
    slider("amplitude", "声波高度", "Wave height", "px", 10, 36, 2, defaults.amplitude),
    slider("memory", "记忆轨道亮度", "Memory track opacity", "%", 20, 80, 5, defaults.memory),
  ],
  geometry: {
    zh: "分开记录音量与静音。thickness 控制扬声器线宽，amplitude 控制波形高度，stagger 决定各段声波何时展开。静音保留亮度为 memory 的轨道和原位置，显示恢复值。拖动解除静音。加大音量读数，保留静音时的空心位置标记。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Keep volume and mute separate. Use thickness for speaker strokes, amplitude for waveform height, and stagger for wave delays. While muted retain the track at memory percent opacity and show the restore level. Adjusting the volume unmutes it. Enlarge the volume reading and keep a hollow position marker while muted. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "设为 60% 后静音，轨道保留 60% 的位置，恢复时回到 60%。",
    en: "Muting and restoring 60% returns to 60%.",
  },
});
