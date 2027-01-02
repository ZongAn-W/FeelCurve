# FeelCurve 原有 15 个动效升级实施文档（方案 C）

> **历史归档**　这份方案记录 2026-12-27 的基线和实施计划，后续批次已经完成并发布，文中“待实施”、命令、数量与文件位置只适用于当时版本。当前动效目录见[动效索引](../effects/effect-index.md)，现行设计与验收标准见[动效设计与验收标准](../design/motion-quality.md)。

**状态**　历史方案（已归档）　·　**基线**　2026-12-27，`6aab76a` 及当日工作区改动　·　**范围**　`packages/web`

先修正会让用户误操作的交互，再让首页卡片进入视野后播放，并把卡片参数带进调参页。逐项打磨 15 个动效时，同步更新源码、提示词与验收清单。

[实施顺序](#batches) · [问题复现](#findings) · [15 个动效索引](#catalog) · [首页与调参](#preview) · [逐项实施](#details) · [新参数](#options) · [同步交付](#delivery) · [测试与发布](#release)

<a name="batches"></a>

## 1. 实施顺序

建议每批独立提交，先补失败用例，再改实现、提示词和验收清单。批次 1 的修复可以先发布，不必等全部视觉打磨完成。

| 批次 | 交付内容 | 进入下一批前要看到的结果 |
| --- | --- | --- |
| 0　记录基线 | 在当前工作区构建，记录站点截图、输入事件和动画时间，补浏览器测试入口 | 能重复触发第 2 节的问题，区分当前源码、旧构建和真机结果 |
| 1　操作正确性 | 先修长按、开关和弹窗，再处理光斑残留、两类数字和系统动态偏好 | 移出不会确认，停住不会误切，焦点留在弹窗内，切换偏好能停止非必要运动 |
| 2　首页与调参 | 首页的首次播放、重播和离屏暂停，卡片预设传递，文字与列表合并重播 | 等两秒再下滚仍能看到首次演示，连续调九次只完整重播一次。从卡片进入调参后参数一致 |
| 3　指针与操作反馈 | 磁吸、光斑、玻璃、提交、开关、长按 | 鼠标、触屏、键盘均能触发及取消适用操作，首尾无残影、无重复确认 |
| 4　文字与数据 | 逐字浮现、数字滚动、数字滚轴、骨架屏、列表 | 可复现新模式，原有默认值和老链接仍有效，快速改值不跳回起点 |
| 5　浮层与导航 | 通知补位、导航拉伸、弹窗时序、主题切换 | 交互可中断，最终位置、焦点和主题均正确 |
| 6　发布验收 | 站点、双语、提示词、参数链接、录屏、字体及整库回归 | 按第 8 节留存证据，未测项目明确标出，按批次可回退 |

**范围边界**　沿用当前站点的视觉体系、公开路径、技术栈和参数链接。新加入的 `tilt-card`、`dock-magnification`、`text-scramble`、`like-burst`、`swipe-stack` 只做回归，不重做。新增动效排期另见[动效候选清单](../effects/effect-roadmap.md)。无需改后端、数据库或登录流程。

**第一个可交付改动**　用 390×844 触屏视口复现长按越界，再给 [HoldToDelete](#fx07) 补取消逻辑和对应用例。在同一批里更新中英文提示词，明确只有持续按住且未移出按钮才能确认。

<a name="findings"></a>

## 2. 问题复现与通过条件

改造前，前端类型检查通过，单测 **57/57** 通过。以下交互记录来自本地 Edge 无头浏览器。先用已有的 15 项构建逐页检查，再用当日工作区组件复核关键路径。旧构建与当前移动端布局有差异，最终验收使用最新构建。触屏记录来自浏览器模拟，iOS 和 Android 真机仍需验证。

**实施前的版本检查**　记录当前提交及相关未提交文件，确认两个注册表均包含 20 项。为第 3 节每个原有动效保留一条无参数详情路径、一条调过参数的旧链接、一次输入及结束状态的记录。先在这份基线上运行 R1–R7，若某项已修复，保留通过的测试即可。

| 编号 | 复现步骤与已观察到的现象 | 修复后如何判定 |
| --- | --- | --- |
| R1　长按越界 | 在按钮右边缘内 3px 按下，约 300ms 后向右移 8px，停在外面等满 1500ms。仍显示已删除。大幅滑动会收到 `pointercancel`，容易漏掉小幅越界 | 第一次越界即取消，移回也不恢复，确认回调为 0 次。按钮内同样移动 8px 并按满时恰好确认 1 次 |
| R2　拖动停顿 | 从关闭侧快速向右拖 18px，停 430ms 再松手。未过 28px 中点却切到开启 | 停顿后回到关闭，立即松手且速度超过阈值才按快甩处理 |
| R3　弹窗焦点 | 打开后焦点在面板上，第一次按 `Shift+Tab` 就落到背后的打开按钮 | 第一次反向跳到弹窗最后一个可聚焦控件，正向回到第一个，关闭才返回触发点 |
| R4　光斑残留 | 指针移近左边缘再移出，850ms 后卡面回正，光斑透明度为 0，亮边图层仍为 1。触屏按下时光斑也未立即对准手指 | 普通模式亮边与光斑同进同退，触点一落下即定位。减少动态效果时保留居中静态光斑 |
| R5　动态偏好 | 动画中开启系统“减少动态效果”，光斑卡片仍随指针倾斜，两类数字在后续采样中继续变化 | 收到偏好变化后，下一次绘制显示稳定状态。恢复允许动态效果时不补播旧动画 |
| R6　连续调参 | 约每 52ms 调一次间隔，共 9 次。文字从 45ms 调到 90ms，列表从 30ms 调到 75ms，首个节点各被替换 9 次 | 读数、链接与提示词持续反映最新值。连续输入期间不反复清空内容，结束后按最后值完整重播一次 |
| R7　错过首播 | 在 1440×960 首页顶部停 2 秒再向下滚。两种数字、文字和列表都已播完。屏幕外骨架屏仍有 8 个运行中的动画 | 卡片首次达到可见阈值再演示，完全离屏的流光暂停。用运行状态和帧采样检查，不据此推算节电比例 |

**另两项由源码与参数校验发现**　原有 15 项中有 11 项的首页预设与详情默认值不同。首页效果卡片把预设传给 Demo，调参入口却只带路径名。果冻开关还存在步长不匹配。按第 4.2 节补页面测试，单独记录结果。

**保留已通过的操作**　磁吸与液态玻璃按压后可复位，提交连点只完成一轮，数字从 `NaN` 可恢复，骨架屏切换到实际内容前后高度均为 260px，导航快速切换及换行后仍对齐。第 5 节的视觉建议另按新用例评估。

<a name="catalog"></a>

## 3. 组件与参数索引

下表按[现有注册顺序](../../packages/web/content/effects/registry.ts)排列。点击名称看实施步骤，点击路径名看规格。共 60 个既有参数，列出的是**详情页默认值**。首页以 `spec.previewParams` 覆盖部分值。单位、范围和步长以对应 `spec.ts` 为准。

| 动效 | 路径与规格 | 实现入口 | 现有默认值 | 批次 |
| --- | --- | --- | --- | --- |
| [01 磁吸按钮](#fx01) | [`magnetic-button`](../../packages/web/content/effects/magnetic-button/spec.ts) | [组件](../../packages/web/components/effects/MagneticButton.tsx) · [演示](../../packages/web/components/effects/MagneticButtonDemo.tsx) · [提示词](../../packages/web/content/effects/magnetic-button/prompt.ts) | `radius=140` `pull=16` `stiffness=260` `damping=20` `scale=1.03` `glow=true` | 3 |
| [02 光斑卡片](#fx02) | [`spotlight-card`](../../packages/web/content/effects/spotlight-card/spec.ts) | [组件](../../packages/web/components/effects/SpotlightCard.tsx) · [演示](../../packages/web/components/effects/SpotlightCardDemo.tsx) · [提示词](../../packages/web/content/effects/spotlight-card/prompt.ts) | `size=220` `intensity=0.22` `tilt=6` `scale=1.02` `borderHighlight=true` | 1、3 |
| [03 文字逐字浮现](#fx03) | [`staggered-text`](../../packages/web/content/effects/staggered-text/spec.ts) | [组件](../../packages/web/components/effects/StaggeredText.tsx) · [演示](../../packages/web/components/effects/StaggeredTextDemo.tsx) · [提示词](../../packages/web/content/effects/staggered-text/prompt.ts) | `stagger=45` `duration=520` `rise=22` `blur=6` | 2、4 |
| [04 液态玻璃按钮](#fx04) | [`liquid-glass-button`](../../packages/web/content/effects/liquid-glass-button/spec.ts) | [组件](../../packages/web/components/effects/LiquidGlassButton.tsx) · [演示](../../packages/web/components/effects/LiquidGlassButtonDemo.tsx) · [提示词](../../packages/web/content/effects/liquid-glass-button/prompt.ts) | `blur=10` `tint=0.13` `bounce=0.6` `highlight=true` | 3 |
| [05 提交按钮三段变形](#fx05) | [`submit-button`](../../packages/web/content/effects/submit-button/spec.ts) | [组件](../../packages/web/components/effects/SubmitButton.tsx) · [演示](../../packages/web/components/effects/SubmitButtonDemo.tsx) · [提示词](../../packages/web/content/effects/submit-button/prompt.ts) | `shrinkMs=300` `checkMs=280` `bounceMs=460` `successMs=900` `breathe=true` | 3 |
| [06 果冻开关](#fx06) | [`jelly-toggle`](../../packages/web/content/effects/jelly-toggle/spec.ts) | [组件](../../packages/web/components/effects/JellyToggle.tsx) · [演示](../../packages/web/components/effects/JellyToggleDemo.tsx) · [提示词](../../packages/web/content/effects/jelly-toggle/prompt.ts) | `duration=350` `stretch=0.38` `maxStretch=11` `dragSlop=3` | 1、3 |
| [07 长按确认删除](#fx07) | [`hold-to-delete`](../../packages/web/content/effects/hold-to-delete/spec.ts) | [组件](../../packages/web/components/effects/HoldToDelete.tsx) · [演示](../../packages/web/components/effects/HoldToDeleteDemo.tsx) · [提示词](../../packages/web/content/effects/hold-to-delete/prompt.ts) | `holdMs=1500` `resetMs=180` `ringWidth=3` | 1、3 |
| [08 数字滚动](#fx08) | [`animated-number`](../../packages/web/content/effects/animated-number/spec.ts) | [组件](../../packages/web/components/effects/AnimatedNumber.tsx) · [演示](../../packages/web/components/effects/AnimatedNumberDemo.tsx) · [提示词](../../packages/web/content/effects/animated-number/prompt.ts) | `duration=420` `precision=0` `separators=true` | 1、4 |
| [09 数字滚轴](#fx09) | [`digit-roller`](../../packages/web/content/effects/digit-roller/spec.ts) | [组件](../../packages/web/components/effects/DigitRoller.tsx) · [演示](../../packages/web/components/effects/DigitRollerDemo.tsx) · [提示词](../../packages/web/content/effects/digit-roller/prompt.ts) | `duration=900` `stagger=45` `cycles=1` | 1、4 |
| [10 骨架屏流光](#fx10) | [`skeleton-shimmer`](../../packages/web/content/effects/skeleton-shimmer/spec.ts) | [组件](../../packages/web/components/effects/SkeletonShimmer.tsx) · [演示](../../packages/web/components/effects/SkeletonShimmerDemo.tsx) · [提示词](../../packages/web/content/effects/skeleton-shimmer/prompt.ts) | `duration=1400` `stagger=90` `sheen=0.08` `radius=6` | 2、4 |
| [11 列表错落入场](#fx11) | [`stagger-list`](../../packages/web/content/effects/stagger-list/spec.ts) | [组件](../../packages/web/components/effects/StaggerList.tsx) · [演示](../../packages/web/components/effects/StaggerListDemo.tsx) · [提示词](../../packages/web/content/effects/stagger-list/prompt.ts) | `stagger=30` `duration=320` `rise=12` `cap=8` | 2、4 |
| [12 浮层退场](#fx12) | [`toast-exit`](../../packages/web/content/effects/toast-exit/spec.ts) | [组件](../../packages/web/components/effects/ToastStack.tsx) · [演示](../../packages/web/components/effects/ToastStackDemo.tsx) · [提示词](../../packages/web/content/effects/toast-exit/prompt.ts) | `enterMs=220` `exitMs=190` `travel=16` `holdMs=2600` | 2、5 |
| [13 导航滑动指示条](#fx13) | [`nav-indicator`](../../packages/web/content/effects/nav-indicator/spec.ts) | [组件](../../packages/web/components/effects/NavIndicator.tsx) · [演示](../../packages/web/components/effects/NavIndicatorDemo.tsx) · [提示词](../../packages/web/content/effects/nav-indicator/prompt.ts) | `duration=260` `thickness=2` `glow=true` | 5 |
| [14 弹窗入场](#fx14) | [`modal-entrance`](../../packages/web/content/effects/modal-entrance/spec.ts) | [组件](../../packages/web/components/effects/ModalEntrance.tsx) · [演示](../../packages/web/components/effects/ModalEntranceDemo.tsx) · [提示词](../../packages/web/content/effects/modal-entrance/prompt.ts) | `overlayMs=180` `panelMs=220` `closeMs=150` `offset=8` `scale=0.98` | 1、5 |
| [15 圆形主题揭示](#fx15) | [`theme-reveal`](../../packages/web/content/effects/theme-reveal/spec.ts) | [组件](../../packages/web/components/effects/ThemeReveal.tsx) · [演示](../../packages/web/components/effects/ThemeRevealDemo.tsx) · [提示词](../../packages/web/content/effects/theme-reveal/prompt.ts) | `duration=350` `fromClick=true` `fade=true` | 5 |

> 当日工作区已有磁吸按钮的连续吸附曲线、固定测量区、键盘按压和光晕更新，也有 5 个新增组件与共用的动态偏好钩子。实施前核对本地差异，以保留这些工作为前提。`toast-exit` 的组件文件名为 `ToastStack.tsx`。

<a name="preview"></a>

## 4. 首页预览与详情页调参

### 4.1 先分清三个使用场景

| 场景 | 当前入口 | 实施边界 |
| --- | --- | --- |
| 首页效果库 | [首页效果库](../../packages/web/components/site/EffectLibrary.tsx) | 传 `compact`，使用共用播放逻辑。用显式的首页标记区分场景，避免把详情页当成卡片 |
| 调参页 | [调参页](../../packages/web/components/detail/EffectView.tsx) | 保留即时参数、提示词、复制和分享。只合并需要从头播放的演示。深浅舞台按现有能力验收 |
| 首页工作台 | [首页](../../packages/web/components/site/HomeHero.tsx) · [录制入口](../../packages/web/components/site/HeroWorkbench.tsx) | 正常访问播放四套预录视频之一，`/?hero-record=1` 才挂载真实工作台。效果库的新播放逻辑不接管这两处 |

### 4.2 从卡片进入调参页时保留手感

**建议的导航规则**　首页卡片的名称链接与“调参”入口保留卡片当前的效果参数。直接打开原有无参数详情路径或点击重置仍使用详情默认值。首页工作台视频、全站搜索等其他入口保持原行为。

1. 在 [types.ts](../../packages/web/content/effects/types.ts) 旁提供共用的纯函数，按 `normalizeParams(spec, { ...defaultParams(spec), ...spec.previewParams })` 得到可还原的预设。首页卡片 Demo 与卡片链接都用这组值。只对本期 15 项调整入口，保留另 5 项的既有行为。
2. 对卡片链接只写与默认值不同的效果参数，布尔值用 `1` 或 `0`。保留各自路由前缀，不锁定提示词语言、技术栈或变体。`previewScale`、`previewWidth` 和首播状态只影响展示，不带入链接。首页精简演示的通知保留策略也不写入提示词。
3. 将果冻开关 `previewParams.duration` 从 340ms 调到最近的合法值 350ms。该滑块从 200ms 开始，步长 25ms。增加单测，检查每项预设归一化前后是否相等，防止无意间引入滑块无法表示的值。
4. **验收**　覆盖 15 项预设从首页到调参页的往返。磁吸按钮的手感参数在首页与详情页保持一致，卡片进入后为 `radius=140`、`pull=16`、`scale=1.03`，仅用 `previewScale=0.9` 缩放卡片外观。数字滚动由卡片进入为 720ms，直接访问无参数详情页为 420ms。

### 4.3 首页什么时候播放

建议新增 `packages/web/lib/use-preview-playback.ts`，供首页卡片使用。在 [EffectModule](../../packages/web/content/effects/types.ts) 的 `Demo` 属性中增加可选的 `preview`，由卡片传递是否可见、首播或重播序号。保留 `compact` 原有布局含义。只让需要播放控制的演示读取新字段，详情页和录制入口不传。

| 类别 | 对象 | 行为 |
| --- | --- | --- |
| 播一次 | 逐字浮现、数字滚动、数字滚轴、列表 | 固定舞台尺寸。首次进入可见区域再启动。已完成后上下小幅滚动不重复播放 |
| 循环 | 骨架屏 | 初次可见才开始，完全离屏或页面隐藏时暂停，返回时按原进度继续 |
| 定时示例 | 浮层退场 | 延后示例通知的自动推送。可见前不启动计时，手动推送优先。不给隐藏的卡片反复发送读屏通知 |
| 用户操作 | 其余 9 项 | 立即可操作。进入视野、悬停和聚焦不得自动提交、删除、切换开关、打开弹窗或切换主题。原有指针悬停反馈照常工作 |

建议以以下数值开始验证。它们属于站内预览策略，不写入复制给用户的动效提示词。

1. 观察稳定的舞台外框，`IntersectionObserver` 阈值取 `[0, 0.4]`。可见面积达到 40% 且页面可见时排队，同批按页面顺序间隔 60ms，额外延迟最多 180ms。按键或指针主动操作立即优先，取消该卡待播任务。
2. 完全离屏、切到后台或筛选移除时清掉待播任务。尚未启动的可以重新排队。播到一半的一次性演示直接落到终态，循环演示暂停。卡片只改播放状态，不卸载有焦点、已选择或正在输入的控件。
3. 对已完成的一次性演示，精细指针再次进入可重播一次。卡片内提供可聚焦的重播按钮，支持点击、触摸、Enter 和 Space。复用已有按钮，避免把整个含有链接和控件的卡片包装成按钮。防止同一次移入再点击触发两轮。
4. 在列表层按 `slug` 记录已播放项，筛选来回不重播整屏。卸载时断开观察器、取消延迟并释放监听。缺少观察器时允许正常播放一次，服务端输出可读内容，禁用脚本也不留空白舞台。
5. 开启减少动态效果时立即呈现终态。关闭偏好后等待下一次主动触发。首页预览的观察器仅放在站点层，尤其保留逐字浮现组件独立使用时挂载播放一次的约定。

### 4.4 连续调参只完整重播一次

[滑块](../../packages/web/components/detail/ParamControls.tsx)继续即时调用 `onChange`。`ParamControls` 将拖动开始和结束通知 `EffectView`，后者只给文字和列表 Demo 传入本轮播放所需的参数快照。将重播调度局限在 `StaggeredTextDemo` 和 `StaggerListDemo` 的动画子树，不给工作台或整张卡片换 `key`。

- **即时更新**　`normalizeParams` 后直接更新读数、提示词、规格、复制内容和地址栏。用户在拖动中复制参数链接，应读到当前滑块值。其余可实时跟手的效果不加等待。
- **合并重播**　按下滑块后暂存本轮演示所用参数，预览保留可读终态。松手、取消或失焦时按最新有效值提交一次。键盘连续输入及无指针的辅助操作在最后一次变更后静默 120ms 再播放。重复的结束事件按同一序号去重。
- **抢占与重置**　明确点击重播、重置或切换相关选项时清掉待播任务并使用最新值。首次从链接恢复参数时只按还原值启动。改变提示词语言或技术栈不重播。滑块、重播按钮和焦点始终保留。
- **专项检查**　连续输入 9 次，保持按住超过 120ms 再移动，最终只提交一轮。再测键盘长按、最后一次输入后立即复制、切换动效、浏览器后台返回和组件卸载。

### 4.5 减少动态效果与中途打断

复用工作区已有的 [useReducedMotion](../../packages/web/lib/use-reduced-motion.ts)。它用 `useSyncExternalStore` 订阅媒体查询，服务端快照为 `true`。区分首次偏好尚未同步与用户主动开启，避免水合时把正常用户的首播误记为已完成。CSS 同时提供静态首帧。进入可见区域与用户偏好是两个独立条件。

| 中途开启时 | 应保留 | 应立即停止 |
| --- | --- | --- |
| 磁吸、光斑、玻璃、开关 | 点击能力、焦点、开关实际值、光斑静态高光 | 弹簧、倾斜、缩放、惯性跟随。停止已有动画后直接写终值 |
| 文字、列表、数字、骨架 | 完整文案、目标数值、加载语义 | 分段延迟、数字帧循环、扫描高光，清理等待中的数字滚轴 |
| 提交、长按、通知 | 提交结果只回调一次，长按仍需完整计时，通知保留剩余阅读时间 | 装饰动画、状态过渡。严禁用偏好切换代替删除确认或让真实异步请求提前成功 |
| 弹窗、导航、主题 | 当前打开状态、焦点、选中项、已请求的主题 | 未完成的动画及旧结束回调，不等待已取消的 `transitionend` |

<a name="details"></a>

## 5. 逐项实施与验收

以下每项的改动都包括相应的演示与测试。凡影响可复制组件行为的部分，同批按第 7 节更新规格和提示词。新选项的默认值与例子见[第 6 节](#options)。

<a name="fx01"></a>

### 01　磁吸按钮

**目标**　指针移过中心时没有方向突变，文字和光晕跟手，松开能干净复位。

- 沿用 `computeMagneticOffset`、静止磁场测量区和连续弹簧。保留文字跟随系数 0.35、按压缩放 0.98。进入磁场时合并重复的光晕定位，快速移动只在每帧处理最后一个坐标。将测量与样式写入分开。
- 分清按钮本体与外围磁场。离开本体但仍在场内时释放按压、缩放回 1、光晕降至周边强度。关闭 `glow` 或把 `pull` 调到 0 时分别停用对应效果。移动中改参数应基于静止中心重算。
- **验收**　中心和边界偏移均为 0，在半径约 63% 处达到配置的吸附距离。测试缩放过的卡片和详情页，快速离开再进入、键盘按住再失焦均不残留。首页卡片与详情页共用 `pull=16`、`radius=140`，避免进入调参页后手感变弱。

<a name="fx02"></a>

### 02　光斑卡片

**目标**　光线从触点出现，内容有轻微纵深，亮边和光斑一起熄灭。

- 用不旋转的外层接收输入，内层负责倾斜、缩放。进入、按下和移动共用坐标换算，限制在 0% 到 100%。光斑和边框共用位置及透明度，直接定位第一帧，后续位置可用轻阻尼跟随。`contentDepth` 仅移动装饰和文字，不移动可点击区域。
- 在触屏允许纵向滚动，横向拖动只跟光。处理 `pointercancel`、触摸结束和移出。减少动态效果时光斑立即居中，卡面回正。保留 `size` 对应的 CSS 渐变半径，校准规格里误写为直径的说明，避免将旧画面缩小一半。
- **验收**　通过 R4、R5。`borderHighlight=false` 时不绘制亮边。两种极限尺寸下内容不出框，给插槽放入可聚焦链接检查点击与焦点环。

<a name="fx03"></a>

### 03　文字逐字浮现

**目标**　短标题有清晰的节奏，长标题不必等到最后一个字符才读得懂。

- 默认保留中文按字、英文按词。`wordMode` 开启时按语言分词。用 `Intl.Segmenter` 保护组合字符、变体选择符和连写表情。缺少分词能力时保留完整文本片段。保留空白、换行和标点，处理服务端与浏览器分词差异，避免水合警告。
- 将模糊提前到单元时长的前 70% 内消退，位移与透明度继续到终点。`blur=0` 不创建模糊层。新增可选的总延迟上限，按比例压缩间隔，详情页同时显示有效间隔。读屏只读一次原文。
- **验收**　通过 R6、R7。覆盖中英混排、多行、连续空格、`é` 与家庭表情。默认间隔仍为 45ms，`rise=0` 不位移，连续重播不叠帧，不可见字符不单独播放。文字可选中，动画前后高度一致。

<a name="fx04"></a>

### 04　液态玻璃按钮

**目标**　保留单层胶囊和极光底图，让高光随指针改变位置，按压只有一次清晰的回弹。

- 保留 304×68px、1px 边缘与现有模糊、着色范围。用同一组局部坐标控制面光和边缘亮度，压低文字区域的高光。键盘按压从中心反馈。关闭高光时跳过坐标写入。
- 快速重复按压时接续当前形变，取消上一次释放动画。失焦、按压中移出和指针取消统一复位。无背板滤镜支持时提供可读的半透明底色。
- **验收**　普通悬停缩放 1.02、上浮 2px。默认松手约 0.6s 内稳定。测试 `bounce` 两端、高光关闭、最亮与最暗背景、触屏和键盘。无第二层玻璃、无圆角外溢，点击只触发一次。

<a name="fx05"></a>

### 05　提交按钮三段变形

**目标**　文字收起、加载环和结果图标共享中心，转换时不空一拍，成功与失败容易区分。

- 保持 236×54px 外框。建议在文字收起的最后 60ms 淡入加载环，进入结果态后的前 60ms 淡出加载环，交叠包含在已有时长内。成功画勾并回弹，失败显示红色叉号，按 `errorShake` 决定是否再轻微横移。
- 点击时锁定本轮演示结果和计时，避免调参或切换模拟失败导致旧计时器重启。默认按 `300ms 收起 → 760ms 加载 → 900ms 成功或失败 → 待机` 执行。成功描边和回弹并行，成功停留从进入成功态算起。若 `bounceMs > successMs`，以停留时间为准结束回弹并在界面注明实际时长。真实请求未返回前不得预演成功。
- **验收**　普通、失败、连续点击、加载中调参、卸载和中途切换动态偏好各跑一遍。状态提示只宣布实际结果，`aria-busy` 与加载一致，每轮 `onSettled` 最多一次，复位无残留图标。

<a name="fx06"></a>

### 06　果冻开关

**目标**　慢拖按位置落定，快甩按近期速度落定，停住后不再误判快甩。

- 将坐标换算到 104px 轨道本地空间。参考[堆叠卡片的采样方式](../../packages/web/components/effects/SwipeStack.tsx)，释放点也要入样，只保留最后 90ms。时间相同、样本不足或最近一次移动已过期时速度为 0。仅在速度绝对值大于 350px/s 时按速度方向，否则按滑块中心行程 `x > 28px` 判断。
- 保留 `dragSlop` 作为点击容差。建议拉伸像素取 `min(maxStretch, abs(dx) × (1 + 0.2 × min(1, abs(v) / 1400)))`，其中 `v` 以 px/s 计。仍按 36px 滑块宽度和 `stretch` 计算纵向压缩，释放弹簧初速限制为 ±1400px/s。由获得捕获的按钮释放指针，忽略第二根手指，取消时不触发切换。
- **验收**　通过 R2。再测向左快甩、反向后停住、相同时间戳、滚动取消、受控值未被父组件接受。终点在 0 或 56px，缩放回到 1，`aria-checked` 与实际值一致。同步更正提示词中“只取最后两次移动”的旧规则。

<a name="fx07"></a>

### 07　长按确认删除

**目标**　确认只发生在一次完整、连续、始终有效的按住操作之后。

- 区分键盘和主指针，记录输入来源、`pointerId` 和开始时间。在 `pointermove` 用按钮的实时矩形检查坐标。触屏存在隐式指针捕获，不能只依赖 `pointerleave`。首次越界、松开、取消、丢失捕获、焦点丢失、页面隐藏或 Escape 均终止本轮。处理重复事件时保证取消幂等。
- 取消后停止帧循环，清除计时，按已显示进度比例回退。原指针移回不得重启。按满时先将本轮标为已完成，再调用一次回调。进度最后 15% 可提高环的亮度，保持线性计时，不提前变绿。减少动态效果只取消装饰与回退动画。
- **验收**　通过 R1。用可控时间检查 `holdMs − 1ms` 时未确认、达到阈值后首次有效帧才确认。测试第二指、切换窗口、键盘长按重复事件、撤销再按。测试只操作演示状态或模拟回调，不连接真实删除接口。

<a name="fx08"></a>

### 08　数字滚动

**目标**　小额变化快速读完，大额更新保留清晰的减速过程。

- 默认固定时长。启用 `adaptiveDuration` 时，令 `d = abs(target − shown) / max(1, abs(shown), abs(target))`，实际时长为 `duration × (0.4 + 0.6 × min(1, sqrt(d)))`，四舍五入到毫秒。相等直接结束，非有限值直接显示。演示与提示词都要注明此时滑块表示最长时长。
- 改目标时从当前未格式化的数值起步。分组、小数位变化只更新格式，避免重开计时。使用等宽数字并预留新旧值最大宽度，读屏只播报稳定结果。
- **验收**　通过 R5、R7。测试 `10000 → 10100`，默认用 420ms，自适应约 193ms。测试跨零、进位、关闭千分位、两位小数、连续刷新和 `NaN` 恢复。终值精确，旧帧不覆盖新值。

<a name="fx09"></a>

### 09　数字滚轴

**目标**　保留原有整排滚动，增加从个位向高位依次进位、减小时反向滚动的模式。

- 默认每位至少走 `cycles` 圈，仍从左向右错峰。开启 `carry` 后，非负整数按位权对齐，仅变化位参与，从低位到高位依次启动。增加时向上，减少时向下。整数位数变化时预留最大宽度，对缺失位单独淡入或淡出。带负号、非整数或预格式化字符串沿用原模式。
- 令 `n` 为参与滚动的位数。`n > 1` 时总错峰为 `min(stagger × (n − 1), duration × 0.45)`，否则为 0。各位均分错峰，剩余时间用于滚动。中途改值从当前小数行继续，旧动画和“滚动中”提示同时取消。已在运动的位即使新旧目标相同也要落到整数行。
- 反向滚动时将起点 `f` 归入 `[0, 10)`。目标数字为 `d`，目标行取 `t = d + 10 × floor((f − 10 × cycles − d) / 10)`。给 `f` 和 `t` 同加 `10 × ceil(−t / 10)` 行，保持视觉连续且不超出 50 行轨道。例子为从 2 反向一整圈以上到 9，等价于从第 22 行走到第 9 行。
- **验收**　通过 R5、R7。检查 `1,299 → 1,300 → 1,299`、`999 → 1,000`、三圈、单个数字、零错峰及半途再次改值。静态标点不滚动，最后一位在总时长内对齐，不露空行，读屏只读完整目标值。

<a name="fx10"></a>

### 10　骨架屏流光

**目标**　提供一束连续扫过整张卡片的高光，兼顾离屏暂停与加载完成时的稳定布局。

- 默认保留 8 块独立延迟，最后一块默认延迟 630ms。开启 `unifiedSweep` 时，用一层卡片宽度的高光按 `transform` 移动，用 8 个区域共用的遮罩限制照亮位置。以卡片坐标计算高光，不能只让每个不同宽度的色块同时起跑。
- 统一扫光模式下保留 `stagger` 的存储值，在控件和提示词中注明此时不生效。只在尺寸变化时更新遮罩，避免逐帧测量。加载完成即卸载流光。离屏暂停，减少动态效果保留静态骨架。
- **验收**　通过 R7。相同横坐标处的光带对齐，块之间空隙不发光。默认参数下切换内容前后仍为 260px 高。检查深浅底色、窄屏和重复切换，统一模式仅有一条扫光时间线。

<a name="fx11"></a>

### 11　列表错落入场

**目标**　长列表首播不拖沓，后续新增一项时不惊动旧内容。

- 首次入场延迟仍为 `min(index, cap) × stagger`。开启 `animateAdded` 时，在组件内按稳定 `id` 比对前后集合，只有本次新增的行按新增顺序计算延迟。重排、文案更新、父组件重渲染均不触发旧行入场。
- 手动重播重新开始整组，增加一个仅在详情页显示的新增示例入口。动画完成或取消时按行清理，空列表和末行中途删除都能正常结束。
- **验收**　通过 R6、R7。开启新增行入场后，在 6 行后追加两行，默认间隔下新行延迟分别为 0 和 30ms，原 6 行保持可见。验证 20 行列表的延迟封顶、重复重播和中途删行。新增内容允许自然增高，单次入场不引起额外位移。

<a name="fx12"></a>

### 12　浮层退场

**目标**　通知可停留阅读，空位可以平滑补齐，正在退场的文案始终可读。

- 保留 `ToastStack` 现有推送接口、去重及最多 3 条限制。悬停或键盘焦点进入时按剩余时间暂停，二者都离开才继续。关闭时冻结文案并停止交互。退出结束事件和超时兜底只能移除同一条一次。
- 默认固定槽位。开启 `closeGaps` 时，退场完成后再压紧槽位。外层用纵向位移补位，内层负责横向进出，两层不争写一个 `transform`。连续删除从当前可见位置接续。首页精简演示单独管理保留状态，避免用 24 小时定时器模拟常驻。
- **验收**　在空堆栈推送 A、B、C，关闭 B。关闭补位时 A、C 不动。开启时 C 在 B 退完后下移 52px（44px 高度加 8px 间距）。测试焦点与悬停交叠、连关两条、推送重复消息、不同语言和减少动态效果。保留成功 `status`、错误 `alert` 的可访问语义。

<a name="fx13"></a>

### 13　导航滑动指示条

**目标**　切换时前端先到、尾端跟上，快切不会先跑向过期位置。

- 默认保留当前时长和缓动。启用 `elastic` 时，按移动方向让前后两边分别插值，前 60% 略微拉长，末段收回目标宽度。拉长不超过 12px，不越出导航容器。动画用位移与横向缩放，结束后交回静态 CSS 变量。
- 重新选中时从当前画面改道，统一换算到轨道本地坐标。字体加载、语言或宽度变化后重新测量。换行、首次挂载及减少动态效果时直接对齐。
- **验收**　方向键、Home、End 及鼠标连续跨项，最终左右边缘与选中标签偏差均不超过 1 个 CSS 像素。切到 200px 窄布局不跨行飞动。`aria-selected`、焦点与面板内容一致。

<a name="fx14"></a>

### 14　弹窗入场

**目标**　遮罩先稳定，面板随后落定。无论转场进度如何，键盘都能在弹窗内操作。

- 面板在第一帧获得焦点。焦点位于面板本身时，`Tab` 到首项，`Shift+Tab` 到末项。跳过隐藏、禁用与不可交互控件。没有可用项时焦点留在面板。关闭后只向仍存在的触发点恢复焦点。
- 维持遮罩 180ms、面板 220ms 并行启动，关闭 150ms 从当前进度反向。关闭期间禁止已退场内容再次获焦。中途重开取消旧的卸载定时器，旧结束事件不能关闭新面板。减少动态效果时立即完成状态切换。
- **验收**　通过 R3。覆盖首尾双向循环、Esc、点击遮罩、点击面板内部、关闭中重开和触发按钮卸载。测试首页示例与详情舞台，不挪动页面滚动位置。

<a name="fx15"></a>

### 15　圆形主题揭示

**目标**　保留已有圆形扩散和 350ms 默认节奏，重点提升连续切换及降级的一致性。

- 起点依次按指针坐标、键盘触发按钮中心或关闭 `fromClick` 时的舞台中心计算。终点覆盖最远角，保留 `ease-out` 和 200–700ms 范围。检查缩放卡片坐标与全屏坐标，不重复缩放。
- 收到新激活事件时取消旧过渡，按最后的目标主题提交。限制旧回调与降级淡入对新主题的影响。无 View Transitions 且 `fade=true` 时执行 120ms 淡入，关闭淡入或减少动态效果时立即切换。纠正当前演示中统一写成“直接切换”的降级提示。
- **验收**　分别测 [顶栏](../../packages/web/components/site/TopBar.tsx) 的 `fc-theme` 和详情页 Demo 的 `theme-reveal-demo`，不能互相污染。测两个和三个已送达的激活事件、切换中卸载、禁用 API。浏览器快照可能拦截物理连点，分别记录事件送达次数与最终主题，不将程序化触发当成鼠标实测。

<a name="options"></a>

## 6. 新参数与旧链接兼容

下列 **10 个参数是本方案的建议值**，当前注册表尚未提供。继续使用已有数值和布尔控件。默认关闭增强模式，修复类改动直接生效。打开新模式的示例可用参数链接分享，无需更改整站默认值。

| 动效 | 拟用参数 | 默认值与范围 | 启用后可观察的变化 |
| --- | --- | --- | --- |
| 光斑卡片 | `contentDepth` | 0px，0–6px，步长 1px | 文字与装饰沿指针方向最多偏移指定距离 |
| 文字逐字浮现 | `wordMode` | `false` | 对中文按词分段，英文仍按词，混排保留空白 |
| 文字逐字浮现 | `maxDelayMs` | 0ms，0–3000ms，步长 100ms | 0 表示不限。多于一个可见单元时，有效间隔取原间隔与 `上限 / (单元数 − 1)` 中较小值 |
| 提交按钮三段变形 | `errorShake` | `false` | 失败图标在原有停留时间内横移一次，建议 160ms 内按 0、−3、2、0px 变化 |
| 数字滚动 | `adaptiveDuration` | `false` | 小额变化缩短，大额变化不超过所选时长 |
| 数字滚轴 | `carry` | `false` | 只滚变化位，按数值变化方向从低位向高位启动 |
| 骨架屏流光 | `unifiedSweep` | `false` | 从逐块延迟切为整卡连续扫光 |
| 列表错落入场 | `animateAdded` | `false` | 追加项目只播放新行 |
| 浮层退场 | `closeGaps` | `false` | 退场完成后上方通知向下补位 |
| 导航滑动指示条 | `elastic` | `false` | 在原有总时长内先拉长、再收拢 |

**参数链接示例**　以下用例在新增参数落地后执行，直接访问 `/effects/<slug>`。

| 输入 | 预期 |
| --- | --- |
| `/effects/digit-roller?duration=900&cycles=2&stack=vue&variant=full&lang=en` | 无 `carry` 的旧链接仍按原规则滚动，每位至少 2 圈 |
| `/effects/digit-roller?duration=900&cycles=2&carry=1&stack=vue&variant=full&lang=en` | 开启进位，复制参数链接后重开，演示、英文提示词和控件保持一致 |
| `/effects/staggered-text?maxDelayMs=1630&wordMode=1&ref=qa#preview` | 上限吸附到 1600ms。写回时保留 `ref=qa` 与 `#preview` |
| `/effects/spotlight-card?contentDepth=99&borderHighlight=invalid` | 深度限制在 6px，非法布尔值回到原默认值 `true` |

复用 [effect-url.ts](../../packages/web/lib/effect-url.ts) 的读取、规范化与写回流程。缺省回退、数值边界、非法布尔值、`stack`、`variant`、`lang`、无关查询与片段都要测。重置只还原当前动效参数。切换界面语言时保留明确选择的提示词语言。

**已做的方案校验**　将建议参数定义临时加入内存中的规格副本，使用现有解析函数读取并写回以上 4 个示例，结果与表格一致。另按第 4.2 节的规则模拟 15 条卡片链接，均可还原规范化后的预设。实施后仍需在真实页面核对渲染、复制与刷新。

<a name="delivery"></a>

## 7. 每个动效如何同步交付

从第 3 节进入对应文件。每项按以下顺序完成，改变行为的提交同时带上内容与测试。

1. **组件与演示**　`components/effects/*.tsx` 负责实际交互，`*Demo.tsx` 负责演示数据、语言和控件。保留公开 prop、回调和 `data-demo`。真实组件不引入效果库的首播策略。详情页“源码”继续由 `spec.sourcePath` 读取。新增本地依赖时写清文件范围，复制到外部项目不能依赖 FeelCurve 的私有路径。
2. **默认值与界面**　`content/effects/<slug>/constants.ts` 集中定义常量，`spec.ts` 维护参数、预览、技术栈说明和规格读数。[参数控件](../../packages/web/components/detail/ParamControls.tsx) 使用同一份可用性逻辑。禁用项要解释条件，切回原模式可恢复原值。修改可见文案前阅读[文案规范](../design/copywriting.md)。
3. **提示词**　更新各自的 `prompt.ts` 和 `spec.stacks`。检查 `react`、`vanilla`、`gsap`、`vue`、`auto` 五种选择，`full`、`compact`、`retrofit` 三种版本，中英文各一份。通用模式保留行为和数值，按实际环境选择实现。精简版保留取消、降级及新模式条件。改造版没有源码时先索取，有源码时原样保留，只在页面内存中使用。
4. **验收清单**　每个动效中文和英文各严格 7 条，按条件改写既有条目。重点消除“自适应时长与固定时长”“进位与全位滚动”“共享扫光与逐块延迟”“补位与固定槽位”之间的矛盾。注意 `auto` 也包含验收清单，不能只改参数表。保持[纯数据注册表](../../packages/web/content/effects/prompt-modules.ts)与页面注册表的引用、顺序一致。
5. **可复现性**　对每个新参数至少保留一组关闭和开启的提示词样本。旧规格的硬编码默认数值明确标为默认，调参后的要求按当前值判断。检查重载、重置、复制、源码页与导出。改造版输入不得写入链接、本地存储、日志、分析事件或批量导出。

<a name="release"></a>

## 8. 测试与发布

### 8.1 分层验收

| 层次 | 执行方式 | 通过条件 |
| --- | --- | --- |
| 纯逻辑 | 扩展 `packages/web/tests/*.test.ts`，复用磁吸、玻璃、参数链接和提示词测试 | 覆盖速度采样、越界取消、最新一次播放、有效时长、双向滚轴、剩余停留时间、选项开关与步长。用可控时间测边界 |
| 实际页面 | 批次 0 拟新增 `packages/web/scripts/verify-existing-effects.mjs`，使用现有 `puppeteer-core` | 覆盖 R1–R7 和第 5 节逐项用例。失败返回非零状态，记录路径、输入与预期、实际值、截图、浏览器版本。优先使用 `data-effect-card`、`data-demo` 和可访问角色定位 |
| 页面覆盖 | 首页卡片和详情页，中英文，桌面 1440×960 及触屏 390×844 | 15 项均可见、能操作、无横向溢出。补测 320px 和 1040px 附近布局，深浅主题与深浅舞台交叉检查 |
| 可访问性 | 鼠标、触屏、纯键盘、系统偏好预先开启及中途切换 | 焦点可见、取消可用，读屏不逐帧播报。iOS Safari、Android Chrome 真机复核 R1、R2、R4，记录机型、系统与浏览器。未覆盖的环境单列 |
| 动画与性能 | 同一设备、同一构建模式、同一操作轨迹，各采样 3 次，记录中位数 | 比较帧间隔、布局与绘制、长任务、离屏动画数。固定外框前后偏差 ≤1 CSS 像素。离屏流光无运行帧，卸载后无残留回调。不用一次截图推断帧率 |
| 提示词与回归 | 默认参数全量生成，再对新增选项和边界值分别断言 | 原 15 项共 450 种默认组合，当前 20 项整库共 600 种。正文、规则和 7 条清单无冲突。新增 5 项的既有交互脚本仍通过 |

浏览器检查时，按每段动画真正开始的时间采样。除减少动态效果及零幅度分支外，在 60–80ms 附近检查中间状态，在终点检查实际数值和清理情况。设计时长由受控时钟校验，真实浏览器允许采样落在下一帧。记录系统偏好切换时的动画句柄、显示文本和几何状态，避免只看 CSS 属性。

### 8.2 在仓库根目录执行

编辑前阅读 [Web 开发说明](../../packages/web/AGENTS.md) 和本地 Next.js 对应版本指南。以下命令用于实施阶段，按改动范围选择。生产构建验收前先生成受影响的静态资源。

**站点资源**

- 变更中文界面、Demo、规格或提示词后执行 `python packages/web/scripts/subset-fonts.py`，检查并随改动提交 `packages/web/app/(site)/fonts/*.woff2`。仓库中的 Markdown 实施说明不在字体扫描范围内。
- 影响首页工作台或磁吸按钮 Demo 的文案、样式、录制参数或实际画面时，更新四套视频及海报。先处理下方录制安全事项，再在运行当前页面的本地站点上执行录制。
- 如需同步静态提示词，运行 `npm run export:prompts --workspace @feelcurve/web`，在新导出目录核对 `index.json`、文件数量和默认参数。保留原有导出目录。

**录制安全事项**　[现有录制脚本](../../packages/web/scripts/record-hero-demo.mjs) 在录制前、编码后和关闭浏览器后有递归清理路径，单用 `--keep-frames` 仍会触及其中两处。为遵守仓库文件删除规则，录制前先让脚本为每次运行创建唯一的帧目录和浏览器目录，移除这三处自动批量清理行为，保留临时产物。需要批量清理时由用户手动处理。

完成上述调整后，在终端 A 运行 `npm run dev --workspace @feelcurve/web -- -p 3100`。在终端 B 设置 `$env:DEMO_BASE = "http://127.0.0.1:3100"`，执行 `npm run record:hero-demo --workspace @feelcurve/web`。逐项确认 `light-zh`、`light-en`、`dark-zh`、`dark-en` 的日志均为 `loop delta 0.000px`，核对 `packages/web/public/demos/` 中 4 个 MP4 和 4 张 WebP 海报。录制结束后停止本次启动的开发服务，再做生产验收。

**提交前检查与生产页面**

```powershell
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
npm run build:web
npm run start --workspace @feelcurve/web -- -p 3100
```

以上各步成功后再运行下一步。另开一个终端，确认地址指向本次构建。端口占用时选用空闲端口并同步更新相关地址。

```powershell
$env:VERIFY_BASE = "http://127.0.0.1:3100"
node packages/web/scripts/verify-interactive.mjs
```

[verify-interactive.mjs](../../packages/web/scripts/verify-interactive.mjs) 负责新增 5 项。批次 0 创建旧动效验收脚本后，在同一个终端执行 `node packages/web/scripts/verify-existing-effects.mjs`。历史脚本 [verify.mjs](../../packages/web/scripts/verify.mjs) 的部分选择器仍依赖早期页面，使用前逐项核对失败原因。两者都不能单独证明 15 项升级通过。

### 8.3 每批交付记录

复制下表，按动效填写。记录可复现证据，避免将方案目标当成结果。

| 批次与动效 | 构建版本、环境 | 操作、参数链接 | 预期与实际 | 截图、日志或测试名 | 结论与未测项 |
| --- | --- | --- | --- | --- | --- |
| 1 · 长按确认删除 | 待填 | R1，右缘外 5px | 期望 0 次确认，实际待填 | 待填 | 待执行 |

- [ ] R1–R7 有改前记录和改后断言，15 项各有至少一条正常路径、一次中断或重播及一次减少动态效果检查。
- [ ] 首页卡片预设与调参页一致。旧链接恢复原有行为，新参数可经链接重现，页面与中英文提示词一致。所有组合通过自动检查，未完成的真机或外部项目验证独立列出。
- [ ] 类型检查、单测、生产构建和两组浏览器检查已记录。按改动范围核对字体、四套视频与海报，检查工作区未混入临时截图或其他人的未提交内容。
- [ ] 仅在真实项目完成对应验收后更新 `spec.verified`。站内演示通过、提示词生成成功或脚本通过均不单独改变“待实测”状态。

**回退策略**　按批次保留组件、规格、提示词和测试的一致版本。某个增强模式出现回归时先关闭该项预览入口，修复或回退对应实现与内容，并验证已分享的新链接能安全降级。共用播放逻辑有问题时先恢复卡片原有挂载方式。保留独立交付的防误触和焦点修复，不覆盖原有工作区改动。
