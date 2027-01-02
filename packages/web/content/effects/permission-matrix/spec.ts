import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: permissionMatrixSpec, instructions } = interactiveSpec({
  slug: "permission-matrix",
  component: "PermissionMatrix",
  category: "pointer",
  input: "button",
  name: { zh: "权限矩阵", en: "Permission Matrix" },
  tagline: {
    zh: "点列名批量切换权限，或逐格勾选",
    en: "Toggle a permission column or change one cell at a time",
  },
  description: {
    zh: "在访客和成员之间分配查看、编辑权限。点列名时勾号逐行出现，列头会标出部分选中的状态。",
    en: "Assign view and edit access to guests and members. Column actions draw checks in sequence and show partial selection in the header.",
  },
  tags: ["button", "permissions", "matrix"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("stagger", "逐行间隔", "Row delay", "ms", 0, 180, 10, defaults.stagger),
    slider("burst", "波纹半径", "Ripple radius", "px", 10, 32, 2, defaults.burst),
  ],
  geometry: {
    zh: "保留两行两列，列头区分未选、部分和全部。整列操作时依次描出勾号，撤销时反向收回。size 控制标记大小，stagger 控制行间延迟，burst 决定波纹能扩散多远。加宽单元格间距，保留权限标记与计数。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Keep two roles and two permissions. Distinguish empty, mixed, and full columns. Draw checks in order and clear in reverse. Use size for the marks, stagger for row delay, and burst for ripple radius. Increase cell spacing and keep the permission marks and count visible. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "空列点 1 次增加 2 项，再点回到 0。",
    en: "An empty column adds two grants and a second press returns to zero.",
  },
});
