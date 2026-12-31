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
    zh: "切换设备，再点日期柱查看在线率",
    en: "Switch devices and select a daily bar to inspect uptime",
  },
  description: {
    zh: "适用于设备监控和服务可用性。按在线率缩放七根柱，切换设备时保留日期索引。",
    en: "Use this for device monitoring and service uptime. Scale seven bars by uptime and retain the day index across devices.",
  },
  tags: ["data", "chart", "uptime"],
  params: [
    slider("height", "柱高上限", "Maximum height", "px", 42, 80, 2, defaults.height),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按在线率缩放七根柱，切换设备时保留日期索引。",
    en: "Scale seven bars by uptime and retain the day index across devices.",
  },
  boundary: { zh: "第 1 天从 98% 切换为 76%。", en: "Day one changes from 98% to 76%." },
});
