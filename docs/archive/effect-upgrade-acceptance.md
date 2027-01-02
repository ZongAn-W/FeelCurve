# FeelCurve 动效升级验收记录

> **历史归档**　以下验收结论只对应 2026-12-27 的批次版本，不代表当前目录的测试数量、页面行为或实测状态。

记录日期：2026-12-27
范围：`docs/archive/effect-upgrade-plan.md` 批次 1–5 的自动化回归，以及批次 6 的发布检查。
结论：**自动化检查通过；用户人工验收与其他设备实测尚未完成。**

已移除 Classic 页面与组件，以下结果基于单站点重新构建后的版本。`/classic` 与 `/classic/effects/magnetic-button` 均返回 404，首页与 `/effects/magnetic-button` 返回 200。

本记录只列出实际执行并取得结果的检查。页面演示、脚本和提示词生成都不能替代真实项目验收，因此没有把任何动效的公开状态改为「已实测」。

## 环境

| 项目 | 值 |
| --- | --- |
| 系统 | Windows |
| Node / npm | Node v22.22.0 / npm 10.9.4 |
| 浏览器 | Microsoft Edge 159.0.4402.78，headless |
| 构建 | `npm run build:web`，Next.js 生产构建 |
| 服务 | `npm run start --workspace @feelcurve/web -- -p 3100`，`http://127.0.0.1:3100` |

## 执行结果

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npm run typecheck --workspace @feelcurve/web` | 通过 |
| 单元 / 文案回归 | `npm test --workspace @feelcurve/web` | 70 / 70 通过 |
| 生产构建 | `npm run build:web` | 通过 |
| 新增五项动效 | `$env:VERIFY_BASE='http://127.0.0.1:3100'; node packages/web/scripts/verify-interactive.mjs` | 7 项检查全部通过 |
| 旧 15 项动效 | `$env:VERIFY_BASE='http://127.0.0.1:3100'; node packages/web/scripts/verify-existing-effects.mjs` | 19 项检查全部通过 |

### 新增五项动效（`verify-interactive.mjs`）

- 移动端（390×844）动效库和五项预览。
- 触摸回弹与单卡滑动。
- 3D 卡片鼠标倾斜、键盘操作与减少动态效果。
- Dock 放大衰减与键盘选择。
- 文字乱序重播与恢复。
- 点赞爆发、撤销、调参链接、提示词与减少动态效果。
- 退场期间键盘导航与动态效果偏好切换。

### 旧 15 项动效（`verify-existing-effects.mjs`）

脚本新增于 `packages/web/scripts/verify-existing-effects.mjs`，失败时输出页面路径、断言、截图并返回非零退出码。覆盖：

- **英文 / 中文**：每种语言的首页 20 张卡片，以及 15 个详情页的演示挂载、提示词生成、页面无横向溢出。共 30 次详情页检查。
- **15 项主要交互**：磁吸按钮跟随指针、聚光卡片悬停与离开熄灭、逐字文字分字与重播、液态玻璃按住压缩、提交按钮成功与失败两轮结算、果冻开关状态、长按删除移出边界取消与完整删除撤销、数字滚动刷新 / NaN 透传 / 恢复、数字滚轴换数并停稳、骨架屏加载前后高度不变、列表追加两行、Toast 推送与关闭、导航指示条对齐选中标签、弹窗焦点循环 / Esc 关闭 / 焦点归还、主题揭示切换。
- **减少动态效果**：旧 15 项详情页全部可见且无横向溢出；弹窗开关与导航切换仍可操作。

## 覆盖边界与未测项

以下项目**没有**在本次自动化中得到完整证据，需要在人工验收或后续专项测试中补齐：

- **用户人工验收**：没有替用户确认最终视觉、手感和所有参数边界的可接受性。
- **真实设备**：未在 iOS Safari、Android Chrome 真机上测试；触摸输入仅在 headless 移动视口模拟。
- **性能**：未采集帧间隔、布局 / 绘制耗时、长任务、离屏动画数量或同设备三次采样中位数；不能据此声称达到全部性能指标。
- **完整视口矩阵**：旧 15 项的脚本只跑 1440×960 桌面视口；新增五项跑了 390×844 和 1366×840（含桌面），未单独跑 320 / 1040 宽度。
- **参数穷举**：没有逐项手动验证所有新增参数、边界值与极端组合；单测覆盖参数声明、生成与部分逻辑，不能等同于完整交互矩阵。
- **旧脚本**：未把已过时的 `verify.mjs` 作为本次门禁；旧 15 项由新增脚本覆盖，但并未逐条复刻旧脚本中的全部断言。
- **提示词导出文件**：本次未重新生成静态提示词导出，也未核对 450 / 600 组默认生成组合的产物差异。
- **录屏与视频**：本轮未改首页工作台或磁吸按钮 Demo 的视觉与文案，因此没有重录 4 套演示视频；中文字体子集已在批次 3–5 及移除 Classic 后重建。

## 复现

```powershell
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
npm run build:web
npm run start --workspace @feelcurve/web -- -p 3100

$env:VERIFY_BASE='http://127.0.0.1:3100'
node packages/web/scripts/verify-interactive.mjs
node packages/web/scripts/verify-existing-effects.mjs
```

两个浏览器脚本默认从 `VERIFY_BASE` 读取地址；可用 `CHROME_PATH` 指定 Chromium 浏览器，用 `VERIFY_PROFILE` 指定临时用户目录，用 `VERIFY_OUT` 指定失败截图目录。
