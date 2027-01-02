import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: hangingBadgeSpec, instructions } = interactiveSpec({
  slug: "hanging-badge",
  component: "HangingBadge",
  category: "pointer",
  input: "drag",
  name: { zh: "悬挂工牌", en: "Hanging Badge" },
  tagline: {
    zh: "横拖工牌再松手，工牌绕挂点来回摆动",
    en: "Drag the badge sideways and release it to swing from the pin",
  },
  description: {
    zh: "适用于参会证和团队名片。把水平位移换成角度，松手后用逐次减半的反向摆幅回正。",
    en: "Use this for conference passes and team profiles. Map horizontal travel to a capped angle and halve each return swing.",
  },
  tags: ["badge", "pendulum", "drag"],
  params: [
    slider("angle", "摆角上限", "Maximum swing", "°", 20, 50, 5, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "把水平位移换成角度，松手后用逐次减半的反向摆幅回正。简化悬挂舞台，保留挂带和证件轮廓。舞台外围不另加描边。",
    en: "Map horizontal travel to a capped angle and halve each return swing. Simplify the stage while preserving the lanyard and badge silhouette. Leave the stage unframed.",
  },
  boundary: {
    zh: "挂点固定，摆动过程中绳长不变。",
    en: "Keep the anchor still and the strap length constant.",
  },
});
