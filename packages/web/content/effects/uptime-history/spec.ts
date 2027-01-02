import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: uptimeHistorySpec, instructions } = interactiveSpec({
  slug: "uptime-history",
  component: "UptimeHistory",
  category: "layout",
  input: "button",
  name: { zh: "设备运行记录", en: "Uptime History" },
  tagline: {
    zh: "切换设备查看七日在线率，点柱子核对告警",
    en: "Switch devices and select a day to check uptime alerts",
  },
  description: {
    zh: "主机和网关共用七天刻度。切换设备时保留所选日期，低于虚线的柱子会变色。",
    en: "Compare server and gateway uptime over seven days. The selected day stays put, and bars below the target line change color.",
  },
  tags: ["data", "chart", "uptime"],
  params: [
    slider("height", "柱高上限", "Maximum height", "px", 42, 80, 2, defaults.height),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("stagger", "逐日间隔", "Day delay", "ms", 0, 90, 5, defaults.stagger),
    slider("threshold", "告警阈值", "Alert threshold", "%", 50, 100, 5, defaults.threshold),
  ],
  geometry: {
    zh: "七根柱以 height 为满高，按 stagger 逐日过渡。虚线标出 threshold，低于阈值的日期变色并显示告警文字。切换设备保留日期。突出可用率，保留日期分段和阈值虚线。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Scale seven bars to height and stagger daily transitions by stagger. Draw a dashed line at threshold. Mark lower values with color and alert text. Keep the day when switching devices. Give the uptime figure more weight and keep daily segments and the dashed threshold. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: { zh: "第 1 天从 98% 切换为 76%。", en: "Day one changes from 98% to 76%." },
});
