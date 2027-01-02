# FeelCurve 动效候选清单

[文档导航](../index.md) · [当前动效评级](effect-product-review.md) · [新增动效](adding-an-effect.md)

当前目录有 **201 个动效**。目录调整时从 203 项中撤下 6 项、暂缓 2 项，合并后减少 3 个独立入口。[查看本轮调整与旧链接](catalog-changes.md)。[Effect Atlas](effect-atlas.md) 第一批收录撕取票根、十字线揭图和滚动小地图。目录调整后，第二批新增棱镜流体标题、悬挂画廊和噪声溶解，第三批新增唱片轮播、蓄力方块和裂纹标题。第四批新增幕布预览菜单、剪纸揭幕和滚动边缘折射。[第四批夏夏动效](xiaxia-motion-plan.md#第四批新增-50-项)新增 50 项。下表保留原批次记录；其中 Card Fan、Image Trail 已合并，Jelly Block 和夏夏第四批的 5 项已退出，“已收录”标注保留接入时状态。最新收录情况见[动效索引](effect-index.md)和[动效注册表](../../packages/web/content/effects/registry.ts)。[第 101 至 150 个动效](../archive/effects-101-150.md)包括原排期的 14 项和备选池的 36 项。备选池还剩 **24 项**。

优先选调一个参数就能看出差异、能在效果库卡片里操作、也能用到真实产品里的动效。各批次按交互主题组织，网站上的浏览分组可以单独调整。

夏夏的 AI 灵感相关参考见[开源动效引入计划](xiaxia-motion-plan.md)，其中与现有候选重合的项目沿用本清单的路径名。

## 选型速查

| 批次 | 方向 | 包含组件 |
| --- | --- | --- |
| [第三批](#batch-3) | 触摸手势与布局变化 | 弹性底部抽屉（已收录）、列表拖拽排序（已收录）、卡片展开详情（已收录）、手风琴展开（已收录）、弹性轮播（已收录） |
| [第四批](#batch-4) | 业务操作反馈 | 复制成功变形（已收录）、文件上传进度（已收录）、输入错误抖动（已收录）、购物车飞入（已收录）、图片对比滑块（已收录） |
| [第五批](#batch-5) | 创意视觉组件 | 液态融合菜单（已收录）、全息镭射卡片（已收录）、流光边框按钮（已收录）、扇形扑克牌（已收录）、展开式通知胶囊（已收录） |
| [第六批](#batch-6) | 动态背景 | 流体渐变背景（已收录）、极光背景（已收录）、粒子连线背景（已收录）、鼠标聚光网格（已收录）、水波扰动背景（已收录） |
| [第七批](#batch-7) | 产品交互组件 | 弹性滑块（已收录）、滑动确认按钮（已收录）、自适应导航下拉菜单（已收录）、验证码输入框（已收录）、标签输入与删除（已收录） |
| [第八批](#batch-8) | 文字与图片特效 | 文字粒子聚散（已收录）、可变字体跟随（已收录）、无限文字跑马灯（已收录）、鼠标图片拖尾（已收录）、图片像素消散（已收录） |
| [第九批](#batch-9) | 空间与物理交互 | 3D 环形画廊（已收录）、悬挂工牌（已收录）、弹性绳索（已收录）、物理碰撞气泡（已收录）、弹性果冻方块（已收录） |
| [第十批](#batch-10) | 高级布局与转场 | Bento 网格展开（已收录）、纵向滚动转横向画廊（已收录）、滚动路径绘制（已收录）、遮罩页面转场（已收录）、看板跨列拖拽（已收录） |

**优先试做的 7 个组件**可以按用途分成三组。

- 产品交互可先试自适应导航下拉菜单和 Bento 网格展开。
- 视觉表现可先试液态融合菜单、流体渐变背景和文字粒子聚散。
- 空间与物理交互可先试悬挂工牌和 3D 环形画廊。

[查看备选池](#reserve) · [查看收录条件](#收录条件)

## 如何读这份清单

- 未收录动效的英文名称和路径名是建议值。表中难度按完整演示估计，低难度多用 CSS 或 SVG，中等难度涉及尺寸测量或手势状态，高难度涉及多元素联动、物理模拟或图形渲染。具体实现可按技术栈调整。
- 第三至第十批均计划支持移动端。点按对应点击，触屏拖动对应指针移动，悬停触发的效果应提供点按、拖动或聚焦入口。拖拽只在把手或指定区域内接管手势，避免影响页面滚动。
- 调节项是起点。颜色可以用取色器，方向和混合模式可用选项切换。多色渐变先验证色标增删和参数链接能否还原，再决定是否增加专用控件。

## 第一批 · 鼠标、键盘和触摸试玩（已收录，共 20 个）

| 动效与路径名 | 操作和反馈 | 调节项 | 重点验收 |
| --- | --- | --- | --- |
| 3D 倾斜卡片 `tilt-card` | 指针移过卡面时卡片倾斜，前后景产生视差 | 倾斜角度、透视距离、前景深度、回弹 | 离开后回正，卡面倾斜时命中区域保持稳定 |
| Dock 图标放大 `dock-magnification` | 指针沿图标栏移动，近处的图标依次放大 | 基础尺寸、最大倍率、影响半径、弹簧刚度、阻尼 | 相邻图标连续过渡，键盘聚焦和触摸也能试 |
| 文字解码 `text-scramble` | 点击重播，跳动的字符从左到右还原为原文 | 变化频率、解码时长、随机字符占比 | 不拆开组合字符，读屏只读原文，连续重播不串帧 |
| 点赞粒子爆发 `like-burst` | 点赞时爱心填色并弹跳，粒子向外散开 | 粒子数量、扩散半径、弹跳幅度、时长 | 取消点赞不发射粒子，快速切换时状态准确 |
| 堆叠卡片滑动 `swipe-stack` | 左右拖动顶卡，轻拖松手弹回，拖远或快甩时下一张补位 | 旋转角度、堆叠间距、后层缩放、距离和速度阈值、回弹阻尼 | 区分快甩和停住后松手，取消手势不切卡，支持键盘 |

## 第二批 · 滚动交互（已收录，共 25 个）

首页卡片和详情页提供独立滚动区域，滚动到边界时仍能继续浏览页面。前四项按滚动进度变化，导航栏根据方向和触发距离收起或显示。

| 动效 | 操作和反馈 | 调节项 |
| --- | --- | --- |
| 滚动文字点亮 `scroll-text-reveal` | 段落随滚动逐字或逐词变亮 | 初始透明度、过渡宽度、滚动距离、模糊程度 |
| 滚动卡片层叠 `scroll-card-stack` | 后一张盖住前一张，底层卡片逐渐缩小 | 层间距、缩放比例、滚动行程 |
| 多层滚动视差 `scroll-parallax` | 前景和背景以不同速度移动 | 前后景速度比、位移上限、跟随延迟、滚动行程 |
| 滚动缩放图片 `scroll-image-zoom` | 图片从小卡片扩展到整个舞台 | 起始比例、圆角、滚动行程 |
| 隐藏式导航栏 `auto-hide-nav` | 下滚时收起导航，上滚时显示 | 触发距离、收起时长、显示时长 |

## 夏夏的 AI 灵感 · 三批引入（已收录，共 50 个）

来源、许可和验收记录见[引入计划](xiaxia-motion-plan.md)。下表列出原排期之外的 19 项，另有 6 项在原排期标注「已收录」。墨滴相连是导航滑动指示条的预设，不重复计数。

| 动效与路径名 | 触发方式与效果 | 调节项 |
| --- | --- | --- |
| 拖动加减 `drag-stepper` | 横拖预览，达到刻度后松手改数 | 触发距离、回中时长、数值步长 |
| 下拉刷新 `pull-to-refresh` | 只在列表顶部下拉，松手发起一次更新 | 触发距离、复位时长 |
| 磁吸旋钮 `magnetic-knob` | 转动时预览，松手吸附到最近一档 | 刻度跨度、吸附时长 |
| 双环区间 `range-slider` | 分别拖动上下限，保留两端最小间距 | 最小间距、价格步长 |
| 购物车数量更新 `cart-updates` | 点按加减同步更新合计，数量归零时只留加号 | 展开宽度、过渡时长 |
| 纸扇色卡 `color-fan` | 点一张色卡，纸扇绕底部展开，选中的颜色抬起 | 展开角度、过渡时长 |
| 色相圆环 `hue-wheel` | 沿圆环拖动，中心色块和角度一起变化 | 环宽、过渡时长 |
| 三色混合器 `rgb-mixer` | 拖动三条滑轨，色块和十六进制色号同步更新 | 键盘步长、过渡时长 |
| 图片放大镜 `image-magnifier` | 拖动圆形镜片，放大局部并读取中心色号 | 放大倍率、过渡时长 |
| 心情滑块 `mood-slider` | 拖动评分滑块，表情从皱眉变成微笑 | 嘴角弧度、过渡时长 |
| 翻月日历 `month-picker` | 点箭头翻月，选中的日期在返回时重新亮起 | 翻月距离、过渡时长 |
| 弹性复选框 `spring-checkbox` | 勾选任务时方框收缩回弹，对勾随笔画出现 | 收缩幅度、过渡时长 |
| 环形计时器 `ring-timer` | 转动外圈设定时长，按中央按钮开始或暂停 | 分钟步长、过渡时长 |
| 拉绳灯开关 `pull-cord-switch` | 向下拉灯绳，达到距离后松手切换灯光 | 触发距离、过渡时长 |
| 趋势图查数 `trend-inspector` | 沿折线横拖，标记吸附到最近一天并显示读数 | 标记半径、过渡时长 |
| 多行字数反馈 `character-counter` | 输入文字时进度条增长，超过上限显示超出的字数 | 字数上限、过渡时长 |
| 径向菜单 `radial-menu` | 点开加号，四个素材入口沿圆周向外展开 | 展开半径、过渡时长 |
| 方向揭幕 `directional-reveal` | 从哪一侧移入，说明层就从哪一侧滑入 | 遮罩行程、过渡时长 |
| 搜索框展开 `expanding-search` | 点放大镜展开输入框，关闭后恢复为图标 | 展开宽度、过渡时长 |

<a id="batch-3"></a>

## 第三批 · 触摸手势与布局变化（已收录）

| 动效与建议路径名 | 触发方式与效果 | 建议调节项 | 实现思路与难度 | 重点验收 |
| --- | --- | --- | --- | --- |
| 弹性底部抽屉（已收录）<br>Spring Bottom Sheet<br>`spring-bottom-sheet` | 拖动把手，松手吸附到收起、半开或展开位置 | 吸附阈值、阻尼、回弹、遮罩透明度 | 指针捕获、弹簧动画（中） | 内容滚到顶部后才能下拉抽屉，取消手势回到原档位 |
| 列表拖拽排序（已收录）<br>Drag to Reorder<br>`reorder-list` | 拖动把手抬起一项，经过的条目依次让位 | 抬升高度、缩放、让位速度、弹性 | 指针捕获、FLIP 布局动画（中） | 取消后顺序不变，方向键可以移动同一项 |
| 卡片展开详情（已收录）<br>Expandable Card<br>`expandable-card` | 点按封面，卡片横向展开，标题移到简介上方 | 详情宽度、过渡时长 | React 与 CSS | 展开 1 张封面，按 Escape 收回，标题与封面回到原位。 |
| 手风琴展开（已收录）<br>Accordion<br>`accordion` | 点按标题展开不定高内容，后续条目平滑下移 | 展开和收起时长、缓动、箭头转角 | CSS Grid 行高过渡（低） | 连续开合不跳动，收起后无法聚焦隐藏的链接 |
| 弹性轮播（已收录）<br>Spring Carousel<br>`spring-carousel` | 横向拖动后惯性滑行，再吸附到最近一项 | 惯性、间距、吸附速度、边缘阻力 | 速度采样、弹簧吸附（中） | 快甩后落在有效位置，纵向滑动仍能浏览页面 |

<a id="batch-4"></a>

## 第四批 · 业务操作反馈（已收录）

| 动效与建议路径名 | 触发方式与效果 | 建议调节项 | 实现思路与难度 | 重点验收 |
| --- | --- | --- | --- | --- |
| 复制成功变形（已收录）<br>Copy Confirmation<br>`copy-confirmation` | 点按复制，成功后图标变成对勾，短暂停留再复原 | 描边时长、停留时间、回弹 | Clipboard API、SVG 描边（低） | 剪贴板写入失败时不显示对勾，连续复制会重置计时 |
| 文件上传进度（已收录）<br>Upload Progress<br>`upload-progress` | 选取文件后展示进度，结束时显示结果 | 展开时长、进度平滑度、完成延迟 | 进度事件、状态切换（中） | 演示用模拟进度，取消后旧回调不能覆盖重试结果 |
| 输入错误抖动（已收录）<br>Input Error Shake<br>`input-error-shake` | 提交校验失败时输入框短促横向抖动 | 幅度、次数、衰减、时长 | CSS 关键帧（低） | 保持光标位置，减少动态效果时仍有可读的错误提示 |
| 购物车飞入（已收录）<br>Fly to Cart<br>`fly-to-cart` | 点按加入购物车，商品缩略图沿弧线飞向购物车 | 弧高、缩放、飞行时长、落点回弹 | 元素坐标、贝塞尔曲线（中） | 连续加购时数量准确，飞行结束后移除临时图层 |
| 图片对比滑块（已收录）<br>Image Comparison Slider<br>`image-comparison` | 拖动分界线，在彩色原图和黑白版本之间滑动对比 | 手柄直径、过渡时长 | React 与 CSS | 分界线从 50% 拖到 75%，地平线位置不变，右图剩四分之一。 |

<a id="batch-5"></a>

## 第五批 · 创意视觉组件（已收录）

| 动效与建议路径名 | 触发方式与效果 | 建议调节项 | 实现思路与难度 | 重点验收 |
| --- | --- | --- | --- | --- |
| 液态融合菜单（已收录）<br>Gooey Menu<br>`gooey-menu` | 点按主按钮，子按钮向外分离，连接处先拉伸再断开 | 粘连强度、展开距离、弹性、延迟 | SVG 模糊与颜色矩阵（中） | 滤镜只影响底形，图标保持清晰，收起后子项不可聚焦 |
| 全息镭射卡片（已收录）<br>Holographic Card<br>`holographic-card` | 横移指针，彩色反光扫过卡面，圆章反向转动 | 反光强度、过渡时长 | React 与 CSS | 从左侧移到右侧，彩色反光越过圆章，离开后回到 50% 中点。 |
| 流光边框按钮（已收录）<br>Moving Border Button<br>`moving-border-button` | 悬停、聚焦或点按时，一束光沿边框绕行 | 流动速度、光带长度、发光强度 | 锥形渐变、CSS 遮罩（低） | 不同宽高下光带不越过边框，完整绕行一周没有接缝 |
| 扇形扑克牌（已合并到纸扇色卡）<br>Card Fan<br>`card-fan` | 点按牌堆，五张牌绕底部支点展开或收拢 | 展开角度、动画时长 | [组件源码](../../packages/web/components/effects/CardFan.tsx) | 旧详情页转到 `/effects/color-fan?cards=1`，保留手牌操作 |
| 展开式通知胶囊（已收录）<br>Expandable Status Pill<br>`expandable-status-pill` | 点开未读胶囊，逐条查看消息，已读后数量递减 | 展开宽度、过渡时长 | React 与 CSS | 展开后读完第 1 条，未读数从 3 变 2，收起再展开仍为 2。 |

<a id="batch-6"></a>

## 第六批 · 动态背景（已收录）

| 动效与建议路径名 | 触发方式与效果 | 建议调节项 | 实现思路与难度 | 重点验收 |
| --- | --- | --- | --- | --- |
| 流体渐变背景（已收录）<br>Mesh Gradient<br>`mesh-gradient` | 多个色块缓慢漂移、融合，点按暂停或继续 | 颜色、流速、模糊、色块大小 | 多层径向渐变、变换（中） | 暂停后位置不变，恢复时从原处继续 |
| 极光背景（已收录）<br>Aurora Background<br>`aurora-background` | 多层光带起伏漂移，拖动改变光带走向 | 波幅、速度、颜色、透明度 | Canvas 曲线、渐变叠加（中） | 调整尺寸后光带铺满画面，正文对比度稳定 |
| 粒子连线背景（已收录）<br>Particle Network<br>`particle-network` | 粒子靠近时连线，指针或触点附近的连线随之变化 | 粒子数量、连线距离、速度、影响半径 | Canvas、空间分区（中） | 超出距离的连线消失，每对粒子只连一次 |
| 鼠标聚光网格（已收录）<br>Spotlight Grid<br>`spotlight-grid` | 移动指针或拖动触点，附近网格依次点亮再淡出 | 网格大小、影响半径、亮度、衰减 | CSS 网格、径向遮罩（低） | 聚光中心对准触点，离开后亮度复原 |
| 水波扰动背景（已收录）<br>Ripple Distortion<br>`ripple-distortion` | 点按或划过底图产生波纹，局部图像随之折射 | 波幅、传播速度、衰减、折射强度 | WebGL 位移贴图（高） | 波纹衰减后图像复原，图形上下文不可用时保留底图 |

<a id="batch-7"></a>

## 第七批 · 产品交互组件（已收录）

| 动效与建议路径名 | 触发方式与效果 | 建议调节项 | 实现思路与难度 | 重点验收 |
| --- | --- | --- | --- | --- |
| 弹性滑块（已收录）<br>Elastic Slider<br>`elastic-slider` | 拉过端点后轨道伸长，松手回弹 | 最大拉伸、回弹时长 | 原生范围输入、指针捕获与 CSS 过渡 | 数值保持在 0% 到 100%，Escape 撤销 |
| 滑动确认按钮（已收录）<br>Slide to Confirm<br>`slide-to-confirm` | 拖动手柄越过阈值完成确认，提前松手则复位 | 确认阈值、阻力、回弹、完成时长 | 指针捕获、位置插值（中） | 一次操作只确认一次，手势取消不提交，键盘也能确认 |
| 自适应导航下拉菜单（已收录）<br>Adaptive Dropdown<br>`adaptive-dropdown` | 悬停、聚焦或点按导航项，面板移动并适应内容尺寸 | 移动速度、尺寸过渡、内容延迟、弹性 | ResizeObserver、共享布局动画（高） | 跨项移动不闪烁，窄屏不越界，Escape 关闭并返回焦点 |
| 验证码输入框（已收录）<br>Verification Code Input<br>`verification-code-input` | 输入数字时焦点框前移，第六位填满后依次上跳 | 完成抬升、过渡时长 | React 与 CSS | 粘贴 12a34567 只保留 123456，退格一次恢复到 5 位。 |
| 标签输入与删除（已收录）<br>Animated Tag Input<br>`animated-tag-input` | 输入后确认添加标签，点按删除时其余标签补位 | 缩放、布局速度、弹性 | 稳定标识、布局动画（中） | 中文输入法选词时不误提交，跨行删除后焦点仍可用 |

<a id="batch-8"></a>

## 第八批 · 文字与图片特效（已收录）

| 动效与建议路径名 | 触发方式与效果 | 建议调节项 | 实现思路与难度 | 重点验收 |
| --- | --- | --- | --- | --- |
| 文字粒子聚散（已收录）<br>Particle Text<br>`particle-text` | 粒子聚成字形，指针或触点掠过时散开再归位 | 粒子密度、排斥力、回归速度 | Canvas 字形采样、粒子插值（高） | 字体加载后重新采样，读屏只读一遍原文 |
| 可变字体跟随（已收录）<br>Variable Font Hover<br>`variable-font-hover` | 移动指针或拖动触点，邻近字符逐渐变粗或变宽 | 影响半径、字重、字宽、过渡速度 | 可变字体轴、距离插值（中） | 先检查字体支持的轴与取值范围，字形变化不挤动相邻行 |
| 无限文字跑马灯（已收录）<br>Infinite Marquee<br>`infinite-marquee` | 文字循环向左移动，点按暂停或继续 | 词间距、单圈时长 | [组件源码](../../packages/web/components/effects/InfiniteMarquee.tsx) | 只向读屏软件提供一组文字，暂停后保留当前位置 |
| 鼠标图片拖尾（已合并到指针拖尾）<br>Image Trail<br>`image-trail` | 划过画面时，沿途留下的照片依次缩小消失 | 采样间距、动画时长 | [组件源码](../../packages/web/components/effects/ImageTrail.tsx) | 旧详情页转到 `/effects/cursor-trail?images=1`，保留图片模式 |
| 图片像素消散（已收录）<br>Pixel Dissolve<br>`pixel-dissolve` | 点按图片让像素块散开，再点一次拼回原图 | 扩散距离、动画时长 | [组件源码](../../packages/web/components/effects/PixelDissolve.tsx) | 中途反向沿原路径返回，拼合后不留缝隙 |

<a id="batch-9"></a>

## 第九批 · 空间与物理交互（已收录）

| 动效与建议路径名 | 触发方式与效果 | 建议调节项 | 实现思路与难度 | 重点验收 |
| --- | --- | --- | --- | --- |
| 3D 环形画廊（已收录）<br>3D Ring Gallery<br>`ring-gallery` | 横拖图片环，松手后最近的图片转到正面 | 环绕半径、动画时长 | [组件源码](../../packages/web/components/effects/RingGallery.tsx) | 左右键每次转一格，跨过首尾时保持旋转方向 |
| 悬挂工牌（已收录）<br>Hanging Badge<br>`hanging-badge` | 横拖工牌再松手，工牌绕挂点来回摆动 | 摆角上限、动画时长 | [组件源码](../../packages/web/components/effects/HangingBadge.tsx) | 挂点固定，摆动过程中绳长不变 |
| 弹性绳索（已收录）<br>Spring Rope<br>`spring-rope` | 上下拉动绳结，松手后绳索往复振荡 | 拉伸上限、动画时长 | [组件源码](../../packages/web/components/effects/SpringRope.tsx) | 再次拖动立即中止上次回弹，最终绳结回到中线 |
| 物理碰撞气泡（已收录）<br>Bubble Collisions<br>`bubble-collisions` | 拖动中央气泡，周围气泡被挤开后再归位 | 气泡半径、动画时长 | [组件源码](../../packages/web/components/effects/BubbleCollisions.tsx) | 限制圆心的移动范围，所有气泡都留在边框内 |
| 弹性果冻方块（已退出）<br>Jelly Block<br>`jelly-block` | 点按方块，横向撑开后回弹到原来的形状 | 压缩幅度、动画时长 | [组件源码](../../packages/web/components/effects/JellyBlock.tsx) | 已退出公开目录，历史记录见[目录调整](catalog-changes.md#退出展示) |

<a id="batch-10"></a>

## 第十批 · 高级布局与转场（已收录）

| 动效与建议路径名 | 触发方式与效果 | 建议调节项 | 实现思路与难度 | 重点验收 |
| --- | --- | --- | --- | --- |
| Bento 网格展开（已收录）<br>Expandable Bento Grid<br>`expandable-bento-grid` | 点按区块放大所在行列，再点一次还原 | 展开权重、动画时长 | [组件源码](../../packages/web/components/effects/ExpandableBentoGrid.tsx) | 只允许一个区块展开，其他区块仍可直接选择 |
| 纵向滚动转横向画廊（已收录）<br>Horizontal Scroll Gallery<br>`horizontal-scroll-gallery` | 纵向滚动时，三张风景图依次从右侧移入 | 画面间距、滚动行程 | [组件源码](../../packages/web/components/effects/HorizontalScrollGallery.tsx) | 在两端完整显示首图和尾图，回滚时按原路返回 |
| 滚动路径绘制（已收录）<br>Scroll Path Drawing<br>`scroll-path-drawing` | 滚动时沿曲线描线，回滚时逐段擦除 | 线宽、滚动行程 | [组件源码](../../packages/web/components/effects/ScrollPathDrawing.tsx) | 滚到一半时恰好描出半条路径 |
| 遮罩页面转场（已收录）<br>Page Wipe<br>`page-wipe` | 点按换页，色块遮住画面后向另一侧退场 | 遮罩停留、动画时长 | [组件源码](../../packages/web/components/effects/PageWipe.tsx) | 只在完全遮住画面时换页，过渡中忽略重复点击 |
| 看板跨列拖拽（已收录）<br>Kanban Drag and Drop<br>`kanban-drag-drop` | 拖动任务跨过中线，松手后任务落入另一列 | 抬升距离、动画时长 | [组件源码](../../packages/web/components/effects/KanbanDragDrop.tsx) | 按 Escape 或取消指针时回原列，键盘可直接切换列 |

<a id="expansion"></a>

## 扩展引入（已收录，共 50 个）

本轮引入 50 个动效。其中 21 个来自第三至第十批原排期，已在上方批次表和条目中标注「已收录」；其余 29 个按相同交互主题扩展，按效果库浏览分组列在下面。

首批打磨的 5 个新动效（弹性底部抽屉、列表拖拽排序、手风琴展开、弹性轮播、复制成功变形）已完成桌面与移动浏览器复验，覆盖手势取消、松手速度、键盘操作、减少动态效果、主题切换、参数分享和源码复制。

| 浏览分组 | 新增动效 |
| --- | --- |
| 按钮与开关 | 复制成功变形 `copy-confirmation`、文件上传进度 `upload-progress`、液态融合菜单 `gooey-menu`、流光边框按钮 `moving-border-button`、滑动确认按钮 `slide-to-confirm`、分段滑块 `segmented-slider`、描边勾选复选框 `draw-checkbox` |
| 文字与输入 | 输入错误抖动 `input-error-shake`、标签输入与删除 `animated-tag-input`、文字粒子聚散 `particle-text`、可变字体跟随 `variable-font-hover`、渐变扫光文字 `gradient-text-sweep`、打字机对话 `typewriter-dialog`、翻页字牌 `split-flap-board`、拖动分割标题 `clip-reveal-headline`、指针反色文字 `cursor-invert-text`、滑动下划线链接 `moving-underline-links`、轮换词槽 `rotating-word-slot`、荧光笔高亮 `text-sticker-highlight` |
| 反馈与状态 | 列表拖拽排序 `reorder-list` |
| 布局与空间 | 弹性底部抽屉 `spring-bottom-sheet`、手风琴展开 `accordion`、弹性轮播 `spring-carousel`、购物车飞入 `fly-to-cart`、流体渐变背景 `mesh-gradient`、极光背景 `aurora-background`、粒子连线背景 `particle-network`、鼠标聚光网格 `spotlight-grid`、水波扰动背景 `ripple-distortion`、自适应导航下拉菜单 `adaptive-dropdown`、弹性标签指示条 `elastic-tabs`、环形进度 `radial-progress`、贴纸卷角 `corner-peel`、左滑删除行 `swipe-to-delete`、指针粒子拖尾 `cursor-trail`、点击翻面卡片 `flip-card-reveal`、彩纸爆发 `confetti-burst`、步骤条推进 `progress-steps`、弹性跟随提示 `spring-tooltip`、筛选重排卡片墙 `masonry-filter`、套餐单选卡片 `animated-plan-cards`、渐进清晰图片 `progressive-image-blur`、伸展图文面板 `expanding-panels`、浮动标签输入框 `floating-label-input` |
| 滚动叙事 | 滚动进度线 `scroll-progress-line`、滚动速度倾斜 `scroll-velocity-skew`、滚动驱动横向画廊 `scroll-gallery-drift`、滚动开幕帘 `scroll-curtain-reveal`、滚动数字步骤 `scroll-number-steps`、波浪路径进度 `scroll-squiggle-progress` |

## 第二轮扩展（已收录，共 50 个）

[完整清单、组件规格与验收记录](../archive/effects-101-150.md)覆盖原排期的 14 项和备选池的 36 项。

<a id="reserve"></a>

## 备选池（24 个）

按用途归类，选入批次后把对应条目移到上方，并补充技术方案、移动端操作和验收重点。

### 卡片与空间交互（2 个）

| 动效与建议路径名 | 操作和反馈 | 建议调节项 |
| --- | --- | --- |
| 卡片折角<br>Page Curl<br>`page-curl` | 指针或触点靠近角落时，卡片像纸张一样卷起 | 卷曲范围、阴影、折叠角度 |
| 3D 翻转卡片<br>3D Flip Card<br>`flip-card` | 点按后绕轴翻转到背面 | 转轴、透视距离、时长 |

### 文字与排版（7 个）

| 动效与建议路径名 | 操作和反馈 | 建议调节项 |
| --- | --- | --- |
| 荧光笔划线<br>Marker Highlight<br>`marker-highlight` | 手绘感色块从左向右划过文字 | 笔触粗细、角度、速度、颜色 |
| 字符翻牌器<br>Split-Flap Display<br>`split-flap-display` | 字符像机械站牌一样上下翻动切换 | 翻动速度、随机次数、间隔 |
| 链接下划线跟随<br>Directional Underline<br>`directional-underline` | 下划线从指针进入链接的一侧展开 | 方向、粗细、时长、缓动 |
| 打字机循环<br>Typewriter Loop<br>`typewriter-loop` | 输入、停顿、删除，再切到下一句 | 打字速度、删除速度、停顿时间 |
| 文字纵向翻转<br>Vertical Text Flip<br>`vertical-text-flip` | 整组关键词沿竖直方向翻页替换 | 翻转角度、间隔、透视距离 |
| 遮罩文字揭示<br>Masked Text Reveal<br>`masked-text-reveal` | 文字从裁切区域下方升起 | 位移、时长、分行延迟 |
| 渐变流光文字<br>Text Shimmer<br>`text-shimmer` | 一束高光沿字形扫过 | 亮带宽度、速度、间隔 |

### 背景与指针特效（3 个）

| 动效与建议路径名 | 操作和反馈 | 建议调节项 |
| --- | --- | --- |
| 动态噪点纹理<br>Animated Grain<br>`animated-grain` | 胶片颗粒随时间轻微变化 | 颗粒大小、密度、刷新频率 |
| 鼠标拖尾<br>Pointer Trail<br>`pointer-trail` | 多个圆点以不同延迟跟随指针 | 数量、间距、衰减 |
| 弹性自定义光标<br>Spring Cursor<br>`spring-cursor` | 指针进入可操作区域时改变尺寸和形状 | 尺寸、形变幅度、阻尼 |

### 导航与菜单（2 个）

| 动效与建议路径名 | 操作和反馈 | 建议调节项 |
| --- | --- | --- |
| 全屏菜单展开<br>Fullscreen Menu<br>`fullscreen-menu` | 点按展开整屏菜单，链接依次出现 | 展开方向、遮罩路径、错落时间 |
| 返回顶部按钮<br>Back to Top<br>`back-to-top` | 滚过指定距离后出现，点按回到顶部 | 触发距离、回滚速度、出现方式 |

### 图片与媒体（3 个）

| 动效与建议路径名 | 操作和反馈 | 建议调节项 |
| --- | --- | --- |
| 图片形变转场<br>Image Warp<br>`image-warp` | 两张图片通过局部扭曲和位移连续切换 | 扭曲强度、速度、方向 |
| 图片加载揭幕<br>Image Curtain<br>`image-curtain` | 色块先覆盖图片，加载完成后向另一侧退场 | 方向、覆盖速度、延迟 |
| 图片磁性网格<br>Magnetic Image Grid<br>`magnetic-image-grid` | 指针靠近时图片放大，挤开相邻图片 | 影响范围、放大比例、间隙 |

### 页面转场与滚动叙事（1 个）

| 动效与建议路径名 | 操作和反馈 | 建议调节项 |
| --- | --- | --- |
| 像素页面转场<br>Pixel Page Transition<br>`pixel-page-transition` | 页面按小方块随机消失并重组 | 网格密度、随机程度、延迟 |

### 物理模拟与趣味交互（4 个）

| 动效与建议路径名 | 操作和反馈 | 建议调节项 |
| --- | --- | --- |
| 磁铁吸附<br>Magnetic Snap<br>`magnetic-snap` | 拖动物体靠近目标后自动吸附，拉远后脱离 | 吸附距离、吸引力、脱离阈值 |
| 弹弓发射<br>Slingshot<br>`slingshot` | 拖动拉伸，松手后物体沿抛物线飞出 | 重力、初速度、空气阻力 |
| 天平摆动<br>Balance Scale<br>`balance-scale` | 增减物体后，天平两侧倾斜并逐渐稳定 | 重量、支点、阻尼 |
| 橡皮筋拉伸<br>Rubber Band<br>`rubber-band` | 拖动控制点改变轮廓，松手后恢复 | 拉伸上限、弹性、恢复速度 |

### 复杂业务组件（2 个）

| 动效与建议路径名 | 操作和反馈 | 建议调节项 |
| --- | --- | --- |
| 聊天消息流<br>Chat Stream<br>`chat-stream` | 消息气泡依次入场，输入状态切换，新消息平滑滚入 | 入场距离、气泡间隔、滚动时长 |
| 邮件侧滑操作<br>Swipe Actions<br>`swipe-actions` | 侧滑露出归档和删除选项，继续拖动触发确认 | 操作区宽度、触发距离、回弹 |

## 相近组件怎么选

| 需要验证的行为 | 优先选择 |
| --- | --- |
| 只调整同一列表里的顺序 | 第三批的列表拖拽排序。涉及空列、跨列移动和边缘滚动时选第十批的看板跨列拖拽。 |
| 卡面随指针转动 | 已收录的 3D 倾斜卡片侧重角度与视差。需要色散、箔纸和反射时选第五批的全息镭射卡片。 |
| 展开一组操作按钮 | 第五批的液态融合菜单重点看按钮之间的连接和分离。只需要圆弧布局时选已收录的径向菜单。 |
| 观察图片细节 | 整图变焦可选图片悬停变焦，局部放大可选图片放大镜，查看处理前后差异可选第四批的图片对比滑块。 |
| 滑块到达终点 | 第七批的弹性滑块保留可调整的数值，滑动确认按钮在超过阈值后执行一次操作。 |

## 收录条件

- 同时检查效果库卡片里的精简演示和详情页，覆盖中英文、深浅舞台、键盘、触摸和系统减少动态效果设置。
- 滑块变化要能在演示、提示词和参数链接中复现。四个技术栈与通用模式都要覆盖完整版、精简版和改造版。
- 依照[新增动效指南](adding-an-effect.md)和[文案规范](../design/copywriting.md)补齐源码、双语验收清单与测试。真实项目实测状态单独记录。
- 持续运行的背景和粒子效果应在离开视口后暂停。开启减少动态效果时提供静态画面或直接显示结果。
- 图片演示可先用内置素材。若后续支持本地选图，需验证替换图片后仍能调参，分享链接只保存动效参数。
