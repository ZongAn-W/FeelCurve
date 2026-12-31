# Effect Atlas 引入记录

2026-12-31。原作者 PROJECT Y/O，参考 [Effect Atlas](https://github.com/effect-atlas/effect-atlas/tree/532744c5434c3ba9c11e6d1668b1c9709540fcb2) 的本地演示。[同版本 Effect Atlas License 1.0](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/LICENSE) 覆盖原作及其框架移植，要求保留版权和许可引用，禁止单独售卖及整体或实质性镜像。本批仅参考操作方式，独立设计组件、SVG、示例内容和提示词，未引入原作代码、素材、字体或依赖。

## 候选与验收

| 原作与文件 | 本地选择 | 默认验收 |
| --- | --- | --- |
| [撕票卡片](https://effectatlas.com/zh/effects/tear-off-pricing-ticket) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/tear-off-pricing-ticket/effect.js) | [撕取票根](../../packages/web/components/effects/TearOffTicket.tsx) 参考条码与票身分离。将悬停价格卡改为拖动入场券，区别于滑动确认的轨道滑块。 | 水平拖 47px 松开复原，48px 松开撕下。中途按 Escape 取消。按 Enter 撕下，再按一次复原。 |
| [十字线揭图](https://effectatlas.com/zh/effects/crosshair-image-reveal) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/crosshair-image-reveal/effect.js) | [十字线揭图](../../packages/web/components/effects/CrosshairReveal.tsx) 保留双轴裁切，增加网格吸附与线稿上色。图片对比滑块仅分割一条轴。 | 从 (60%,60%) 向右按一次到 (70%,60%)。松手时 64% 回 60%，65% 进到 70%。拖动中按 Escape 恢复上次落点。 |
| [滚动小地图](https://effectatlas.com/zh/effects/scroll-minimap) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/scroll-minimap/effect.js) | [滚动小地图](../../packages/web/components/effects/ScrollMinimap.tsx) 参考视窗框和点击跳转，以四幅版画及等比缩略图演示。进度线无法预览或跳转。 | 内容滚过一屏，框移动地图高度的 1/4。键盘激活第四幅到达底部。跳转途中滚轮或 Escape 可停止。 |

分享链接保存参数、技术栈、提示词版本和语言。票根状态、揭图位置和滚动位置留在当前实例。搜索 `Effect Atlas` 可列出本批。滚动卡片层叠、共享元素转场已有对应组件，磁力符号阵与文字排斥的操作相近，未重复收录。

| 组件 | 调参范围（默认值，步进） |
| --- | --- |
| tear-off-ticket | threshold 24–80px（48，4），duration 120–720ms（360，20）。控制撕下所需距离和松手后的过渡。 |
| crosshair-reveal | grid 5–25%（10，5），duration 0–500ms（180，20）。控制落点间距和吸附时长，保留两个端点。 |
| scroll-minimap | width 40–80px（56，4），duration 0–1200ms（480，40）。控制缩略图列宽和跳转时长。 |

## 本地检查记录

2026-12-31 新增 3 项，合并 0 项，仅链接 0 项，暂缓 0 项。本地开发服务的 `/catalog.json` 返回 203 项。

- 已重建四份字体子集及源码依赖清单。Web 类型检查通过，Web 测试 155 项、API 测试 52 项通过。每个新动效都覆盖非默认参数下的 30 种提示词组合。
- 本地启动 Web 后运行 `node packages/web/scripts/verify-atlas.mjs`。无头 Edge 在 1280×900 英文深色和 360×800 中文浅色模拟触屏下通过卡片与详情操作，后者启用减少动态效果。检查了拖动与取消、键盘、定位框、预览主题切换。桌面端另测预设、参数链接还原、重置与源码复制，使用模拟剪贴板。
- 另在中文效果库切换站点主题和语言，悬停各卡片后点击标题进入详情页，刷新均可直接打开。
- 尚未部署。下一步在手机真机和读屏环境复查拖动及键盘反馈，在实际项目中验收生成结果。三项保留「待实测」。

## 第二批候选与验收

继续参考 PROJECT Y/O 在同一提交下的演示，许可见页首。本批从本地 HTML 试玩交互，独立实现图形、动效、提示词和示例数据。分享链接只记录调参和提示词选项。

| 原作与文件 | 选择与差异 | 默认验收 |
| --- | --- | --- |
| [彩色流体遮罩](https://effectatlas.com/zh/effects/prismatic-fluid-headline) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/prismatic-fluid-headline/effect.js) | [棱镜流体标题](../../packages/web/components/effects/PrismaticHeadline.tsx) 参考笔画内的局部流动，用彩色曲线和渐隐轨迹填充轮廓。区别于固定方向的渐变扫光。 | 划过两个字时先后上色。停止移动 900ms 后回到静止图案。回车重播，Escape 清除。 |
| [悬挂卡片轮播](https://effectatlas.com/zh/effects/hanging-card-carousel) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/hanging-card-carousel/effect.js) | [悬挂画廊](../../packages/web/components/effects/HangingGallery.tsx) 将单张挂件拓展为整排悬索与画片联动，可循环选画。 | 向左拖 39px 回位，40px 切到下一张，越线后拉回或按 Escape 保留原图。方向键可从第一张回到第五张。 |
| [噪声溶解揭开](https://effectatlas.com/zh/effects/noise-dissolve-reveal) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/noise-dissolve-reveal/effect.js) | [噪声溶解](../../packages/web/components/effects/NoiseDissolve.tsx) 参考不规则溶解边缘，改为从点按位置扩散，昼夜双景可逆切换。图片像素消散则把格子移出画面。 | 点左上角，昼景从触点逐渐变为夜景，1000ms 后不留昼景像素。中途再点反向，按 Escape 回到开始画面。 |

反色镜头与指针反色文字、撕纸转场与遮罩页面转场、撕裂光标与指针粒子拖尾的操作相近。本轮未单独收录这三项。

### 第二批调参与本地检查

| 组件 | 调参范围（默认值，步进） |
| --- | --- |
| prismatic-headline | radius 36–120px（72，4），duration 400–1800ms（900，100）。调节笔刷范围和每一笔的渐隐时长。 |
| hanging-gallery | angle 4–28°（16，2），duration 400–1600ms（880，40）。调节最大摆角和松手后的回摆时长。 |
| noise-dissolve | roughness 10–100%（50，5），duration 400–2200ms（1000，100）。调节溶解边缘的起伏和完整切换时长。 |

2026-12-31。第二批新增 3 项，合并 0 项，仅链接 0 项，另有 3 项因操作相近暂缓。按[目录调整](catalog-changes.md)后的 192 项计算，本地 `/catalog.json` 现有 195 项，搜索 `Effect Atlas` 共 6 项。

- 已生成 Prisma Client、源码依赖清单及四份中文字体子集。Web 类型检查通过，Web 159 项、API 52 项测试通过。新动效每项覆盖 30 种非默认参数的提示词及链接往返。
- 本地开发服务运行 [verify-atlas.mjs](../../packages/web/scripts/verify-atlas.mjs)。无头 Edge 检查两批 6 项的卡片与详情页，覆盖英文深色桌面、中文浅色 360×800 模拟触屏、预览主题切换、键盘、减少动态效果。桌面另测预设、参数链接、模拟剪贴板源码复制和重置。
- 复查了三项的中文卡片、中间帧、点击进入详情与直接刷新。触屏启用减少动态效果时，上色保留到焦点移出或按 Escape。画廊检查 39px、40px、取消和循环切换。灯塔检查中途反向、取消和终点。
- 未部署。手机真机、读屏及真实项目接入仍待实测。

## 第三批候选与验收

原作者和许可同页首，版本仍为 `532744c5434c3ba9c11e6d1668b1c9709540fcb2`。本地试玩原作后独立设计代码、图形和提示词。圆盘和长按原作使用的 Three.js 及附带文件均未引入。参数链接只保存调节项和提示词设置，不保存当前唱片、蓄力结果和裂缝位置。

| 原作与文件 | 选择与差异 | 默认验收 |
| --- | --- | --- |
| [圆盘轮播](https://effectatlas.com/zh/effects/disc-carousel) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/disc-carousel/effect.js) | [唱片轮播](../../packages/web/components/effects/DiscCarousel.tsx) 保留斜放的盘面和旋转，增加侧碟点选与横拖换片。黑胶播放器只控制单张唱片。 | 从第一张向左拖 35px 后松开回位，36px 后松开换到第二张。拖回、取消、Escape 保留选片。左键从第一张切到第五张。 |
| [长按迸发](https://effectatlas.com/zh/effects/hold-to-burst) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/hold-to-burst/effect.js) | [蓄力方块](../../packages/web/components/effects/VoxelBurst.tsx) 按住积蓄能量，方块分解成小立方体并聚回原位。区别于连续加赞和按下立即触发的彩纸。 | 按下 799ms 松开不触发，达到 800ms 只触发一次。提前按 Escape、失焦或触屏滚动均取消。按住空格同样生效。 |
| [裂字悬停](https://effectatlas.com/zh/effects/fractured-word-hover) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/fractured-word-hover/effect.js) | [裂纹标题](../../packages/web/components/effects/FracturedType.tsx) 参考锯齿分割，让裂纹随指针高度移动。与压扁字形的字面受压分开。 | 默认上下两半相距 14px。指针从上移到下时切线限于字框 32% 至 68%。点按或回车固定，再次激活或 Escape 合拢。 |

弧面画廊、波浪画廊与现有环形画廊、悬挂画廊操作相近。胶片抖动按钮的位移较小，暂不单独收录。

### 第三批调参与本地检查

| 组件 | 调参范围（默认值，步进） |
| --- | --- |
| disc-carousel | tilt 20–68°（48，4），duration 200–1000ms（480，40）。控制两侧盘面倾角和换片归位时间。 |
| voxel-burst | holdMs 400–1600ms（800，100），duration 600–2000ms（1200，100）。控制蓄力门槛和方块散开到重组的时长。 |
| fractured-type | gap 4–28px（14，2），duration 80–720ms（280，40）。控制切面间距和开合时长。 |

2026-12-31。第三批新增 3 项，合并 0 项，仅链接 0 项，暂缓 3 项。`/catalog.json` 返回 198 项，三批合计 9 项。站点沿用原有分类，未添加第三方导航。唱片使用 CSS 透视和 SVG，立方体使用 Canvas 深度排序，裂字使用 CSS 裁切，无新增运行时依赖。

- 生成 Prisma Client、源码依赖清单和四份字体子集。Web 类型检查通过，Web 162 项、API 52 项测试通过。三个新动效各覆盖 30 种非默认参数的提示词与链接往返。
- 本地开发服务运行 [verify-atlas.mjs](../../packages/web/scripts/verify-atlas.mjs)，三批 9 项共 36 个卡片和详情页场景通过。无头 Edge 覆盖 1280×900 英文深色桌面及 360×800 中文浅色模拟触屏，触屏启用减少动态效果。检查预览主题切换、键盘操作和状态，桌面另测预设、模拟剪贴板源码复制、参数链接和重置。
- 第三批另测中文卡片点入详情和直接刷新。复核唱片拖动中间帧、方块散开和裂纹展开，调整了阴影和画布边界。长按计时边界由单元测试覆盖。
- 未部署。下一步在手机真机、读屏和真实项目中验证，三项保留「待实测」。

## 第四批候选与验收

参考 PROJECT Y/O 在同一版本的本地演示，许可见页首。组件、图形、提示词均独立编写，未移入照片、脚本或字体。参数链接不保存当前菜单、剪刀位置和滚动位置。

| 原作与文件 | 选择与差异 | 默认验收 |
| --- | --- | --- |
| [幕布菜单](https://effectatlas.com/zh/effects/curtain-menu) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/curtain-menu/effect.js) | [幕布预览菜单](../../packages/web/components/effects/CurtainMenu.tsx) 展开后预览目的地，确认后换图。与滚动开幕帘的单向揭示不同。 | 打开后聚焦第一项，移到第二项只改变预览。Escape 保留第一幅并还焦。再打开选第三项，收起后显示第三幅。 |
| [剪线入场](https://effectatlas.com/zh/effects/cut-line-preloader) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/cut-line-preloader/effect.js) | [剪纸揭幕](../../packages/web/components/effects/ScissorReveal.tsx) 把自动加载改为横拖剪刀，刀尖与纸缝同步。区别于撕取票根的局部拆分。 | 默认拖到 69% 松手合拢，70% 自动剪完并打开。拉回或 Escape 取消。回车可完整播放，再按复原。 |
| [边缘折射色散](https://effectatlas.com/zh/effects/edge-refraction-dispersion) · [原文件](https://github.com/effect-atlas/effect-atlas/blob/532744c5434c3ba9c11e6d1668b1c9709540fcb2/effects/edge-refraction-dispersion/effect.js) | [滚动边缘折射](../../packages/web/components/effects/ScrollRefraction.tsx) 用纵向画卷取代原作横向轮播，只在视口边缘做 RGB 采样偏移。区别于点击后扩散的水波。 | 640px 行程滚到 320px 对齐第二幅，640px 显示第三幅。回滚到顶还原第一幅。画面中部无色散，减少动态效果时直接滚动原画。 |

叠帧索引与菜单预览相近，裁切线转场、海报刊头收拢与已有换页及标题收拢的用途相近，本轮暂缓。

### 第四批调参与本地检查

| 组件 | 调参范围（默认值，步进） |
| --- | --- |
| curtain-menu | stagger 0–120ms（60，10），duration 160–800ms（360，40）。控制相邻选项的入场间隔和幕布开合时长。 |
| scissor-reveal | threshold 40–90%（70，5），duration 600–2000ms（1200，100）。控制松手后自动剪完的门槛和揭幕时长。 |
| scroll-refraction | dispersion 2–32px（14，2），distance 320–1200px（640，40）。控制边缘色散的画布像素偏移和滚完整幅画的距离。 |

2026-12-31。新增 3 项，合并 0 项，仅链接 0 项，暂缓 3 项。四批合计 12 项，本地目录共 201 项。

- 已生成 Prisma Client、四份字体子集和源码依赖清单。类型检查、Web 164 项、API 52 项测试通过。每个新增动效覆盖 30 种提示词组合和参数链接往返。
- [浏览器脚本](../../packages/web/scripts/verify-atlas.mjs)覆盖四批共 48 个卡片及详情场景。无头 Edge 在 1280×900 英文深色桌面及 360×800 中文浅色模拟触屏下验证。后者启用减少动态效果。检查了主题切换、菜单预览及取消还焦、剪切回退及触屏拖动、滚动中点和行程变化。桌面另测预设、分享链接、模拟剪贴板源码复制和重置。
- 本地开发服务验证，尚未部署。真机、读屏和真实项目接入待实测。
