# FeelCurve 动效评级 · V2

[文档导航](../index.md) · [离线截图版](effect-product-review.html) · [动效索引](effect-index.md) · [V1 评分存档](effect-product-review-v1.md) · [历史评分](#历史评分)

选一款动效时，先看它适合哪些页面，试玩时能感受到哪些细节，再看调参面板能否把它调成自己想要的样子。应用广度、制作精良度和调参丰富度合计占 70%。视觉吸引力、创意与辨识度、接入便利性占其余 30%。

<!-- review:summary -->

**共 201 项**，另有 11 个历史入口。评级用于选型和安排打磨顺序，评级变化不影响收录状态。

| 等级 | 分数段 | 数量 | 占比 |
| --- | ---: | ---: | ---: |
| [S · 旗舰](#s-级旗舰) | 90–100 | 13 | 6.5% |
| [A · 精品](#a-级精品) | 80–89 | 43 | 21.4% |
| [B · 优质](#b-级优质) | 70–79 | 100 | 49.8% |
| [C · 待打磨](#c-级待打磨) | 60–69 | 45 | 22.4% |
| [D · 优先复评](#d-级优先复评) | 低于 60 | 0 | 0.0% |

<!-- /review:summary -->

## 怎么读分数

新增和复评时，先按[动效设计与验收标准](../design/motion-quality.md)对照默认画面与操作过程，再给制作和视觉打分。既有分数反映当轮证据范围，不能据此推断已通过后续设计验收。

S 级可作为同类动效的参考样本，A 级值得重点推荐，B 级按场景选用。C 级优先改进评语中提到的细节，D 级先判断是否值得重做、合并或退出展示。调整收录状态需另行决定。

每项按六个维度分别给 1–5 整数分。表头依次简称为广度、制作、调参、视觉、创意和接入。总分 = 广度 × 5 + 制作 × 5 + 调参 × 4 + 视觉 × 3 + 创意 × 2 + 接入，满分 100。同档内一两分的差距不宜解读成优劣。

| 维度 | 权重 | 1 分 | 2 分 | 3 分 | 4 分 | 5 分 |
| --- | ---: | --- | --- | --- | --- | --- |
| 应用广度 | 25% | 只适合一次性玩法 | 依赖少数特定题材 | 同类产品有稳定用途 | 多类产品可用，有明确的内容或输入限制 | 跨行业常见，替换文案或素材即可找到多个合适位置 |
| 制作精良度 | 25% | 核心动作无法完成 | 承诺的关键过程缺失 | 主流程能看懂，衔接、状态或收尾有缺口 | 触发与收尾完整，次要状态仍可打磨 | 运动和反馈层次清晰，适用的中断、复位或边界有具体处理 |
| 调参丰富度 | 20% | 变化难辨或控件重复 | 只改一处节奏，其余多为尺寸或业务数值 | 能分别改变幅度与节奏，或调整两种有用的表现 | 能独立塑造多个方面，组合后手感或形态明显不同 | 多组控制覆盖响应、节奏、造型或模式，可调出不同用途的完整效果 |
| 视觉吸引力 | 15% | 主体难辨 | 变化很小，需提示才能发现 | 操作后反馈清楚 | 焦点鲜明，容易看出哪里可以试玩 | 关键动作突出且层次协调，有明显的试玩吸引力 |
| 创意与辨识度 | 10% | 库内已有相同表现 | 和近邻示例只差局部样式 | 经典模式，细节有区分 | 组合方式或表现手法容易辨认 | 输入与反馈的关系少见，库内缺少直接替代 |
| 接入便利性 | 5% | 需重做核心逻辑 | 需改造多个业务模块 | 需配套素材、布局测量、状态或数据联动 | 常规组件和少量配置即可，允许通用动效依赖 | 组件独立，参考技术栈无需额外动效包，接入点少 |

**等级上限**　先按总分划档。S 级还需制作 5 分、调参至少 4 分，否则最高 A。制作 3 分最高 B，2 分最高 C，1 分只列 D。若确认有持续卡顿、键盘或减少动态效果下关键反馈缺失、取消后状态错误等问题，制作最多 3 分。关键路径无法完成时制作给 1 分。评语写明问题，取最严格的上限，﹡ 标出实际降档项，总分不变。

**证据范围**　本轮逐项对照规格中的参数定义、既有演示截图和评语，并抽查组件与验收记录。制作看演示细节，视觉评估预期吸引力。接入以 React 规格的依赖、素材和联动工作量为参照。上限只用于有证据的问题。未测项目保留原实测状态，评分不代表真机性能、用户偏好调查、无障碍认证或 AI 复现成功率。实测状态见[动效索引](effect-index.md)。

## 三个评分例子

- **001 磁吸按钮**　注册、下载、购票等桌面主按钮都能用。先缩短吸附距离并增大阻尼，再加大吸附距离并减小阻尼，悬停手感差别明显。弹簧、文字跟随和光晕各有作用。触屏保留按压反馈。六项为 5、5、5、5、4、4，合计 97 分，列 S。V1 为 B 级 70 分，分差来自评价标准的变化。
- **077 指针拖尾**　同样有 6 个参数，粒子和图片能调出不同观感，调参给 5。连续拖尾会遮挡正文，适合展台或作品集的局部区域，广度给 3。综合 81 分，列 A。
- **211 剪纸揭幕**　只有 2 个参数，门槛和时长分别控制何时剪开和揭开多快。剪刀与纸缝同步，支持中途取消和点按完成。制作、视觉与创意各 5，综合 81 分，列 A。

## 本轮升级

[逐帧看这 13 项](effect-product-review.html#upgraded) · [设计与验收标准](../design/motion-quality.md)

V2 初评为 D 的 13 项已逐项改版，每项从 2 个参数增加到 4 或 5 个。沿用原权重、分档、应用广度和接入分。制作看操作能否顺利完成和复原，调参看不同组合能否改变实际手感。下表保留本次复评时的前后分数，现行评分以[逐项评分](#逐项评分)为准。

| 动效与画面 | 初评 | 复评 | 原版表现 | 新版操作与结果 |
| --- | ---: | ---: | --- | --- |
| [138 密码显示切换](effect-product-review.html#r138) | D 58 | B 79 | 固定字符整行出现 | 点眼睛逐字揭示，秒数递减。按 Escape、移开焦点或等到超时都能隐藏。 |
| [155 状态徽标切换](effect-product-review.html#r155) | D 59 | B 78 | 圆点变色 | 草拟切到送审，图标沿轨道跃起，落点显示时钟和复核提示。 |
| [159 快捷键录制](effect-product-review.html#r159) | D 48 | B 74 | 组合键整体显示 | 点试按，Shift 和 M 依次落下。录制时可取消，原组合键保留。 |
| [164 修订对比](effect-product-review.html#r164) | D 48 | B 74 | 两种模式都像双栏 | 从行内切到并排，日期移到左右两栏，删除线和下划线保留。 |
| [165 甘特排期图](effect-product-review.html#r165) | D 48 | B 79 | 选中只改变条形粗细 | 将绘制推迟一天，日期从 2–4 日改为 3–5 日，原位留影。拖动中按 Escape 可复原。 |
| [171 设备运行记录](effect-product-review.html#r171) | D 54 | B 72 | 柱高表示运行率 | 先选第二天再切换网关，七根柱子依次变化，保留当天读数与告警线。 |
| [172 快速跳页](effect-product-review.html#r172) | D 59 | B 78 | 单个页标平移 | 点第八个刻度，缩略图随方向转入，页码和圆点一起落到第八页。 |
| [173 双栏移选器](effect-product-review.html#r173) | D 56 | A 84 | 成员在另一栏直接出现 | 选两人移到右栏，成员沿弧线先后跨栏，左栏补位。快速反向后人数与位置一致。 |
| [175 星级分布](effect-product-review.html#r175) | D 54 | B 73 | 只加粗选中的条形 | 点五星，显示 10 条、占比 50% 和对应短评，再点可清除筛选。 |
| [178 双向单位换算](effect-product-review.html#r178) | D 54 | B 75 | 每次输入都上浮 | 输入 25.4 厘米，英寸即时更新为 10，停笔后结果抬起再落下。 |
| [180 权限矩阵](effect-product-review.html#r180) | D 53 | B 74 | 只变勾选和计数 | 先选一格编辑权限，再批量打开查看权限。勾线逐行绘制，列头区分全选和部分选中。 |
| [183 空档案引导](effect-product-review.html#r183) | D 54 | A 82 | 直接切换示例文字 | 载入示例，封面向外翻，两张照片依次扇开。点清空时倒序收回。 |
| [197 静音记忆滑杆](effect-product-review.html#r197) | D 56 | B 78 | 静音后看不出恢复值 | 在 60% 处静音，波形收拢，滑杆和文字标出恢复位置。点恢复回到 60%。 |

**验收范围**　上表各项均在本地 Edge 效果库卡片和详情页操作。对照旧版画面与新版默认构图，检查主体层次、输入响应、完成状态及窄屏适配。离线页保留旧版截图，另附新版默认参数的起始、动作中、结果三帧。图中演示使用中文浅色主题，甘特图按右箭头改期，另测鼠标和模拟触屏拖动。

**复评限制**　测试覆盖中英文、深浅主题、键盘、360 像素模拟触屏与减少动态效果，使用示例数据。未在移动真机、实际业务或其他浏览器上验收，未测每种参数组合的帧率。没有变更站内实测状态。

## 逐项评分

按等级、总分从高到低排列，同分按固定档案号排序。点击名称查看规格。参数列为调参面板的控件数，不直接折算分数。离线版可查看每个参数的名称，按单项分数、控件数或编号排序。

<!-- review:rows -->

### S 级旗舰

| 编号 | 动效 | 等级 | 总分 | 广度 | 制作 | 调参 | 视觉 | 创意 | 接入 | 参数 | 典型场景 | 评分依据 / Review |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 001 | [磁吸按钮](../../packages/web/content/effects/magnetic-button/spec.ts) | S | 97 | 5 | 5 | 5 | 5 | 4 | 4 | 6 | 品牌站试用入口 | 官网注册、下载和购票都能用。半径控制响应范围，吸附距离决定位移幅度，刚度和阻尼调回弹，文字视差与光晕跟随指针。<br>For signup, download, and ticket buttons, tune the reach, pull, and spring independently. The label and glow follow the pointer. |
| 002 | [光斑卡片](../../packages/web/content/effects/spotlight-card/spec.ts) | S | 97 | 5 | 5 | 5 | 5 | 4 | 4 | 6 | 作品集项目卡 | 商品、文章和项目卡都能突出焦点。光斑、边框高光和内容纵深分开调，卡面倾斜时层次清楚。<br>On product and portfolio cards, tune the light, rim, and depth separately to keep layers distinct as the card tilts. |
| 013 | [导航滑动指示条](../../packages/web/content/effects/nav-indicator/spec.ts) | S | 95 | 5 | 5 | 5 | 4 | 4 | 5 | 5 | 设置页标签切换 | 导航、筛选和标签页都能跟随选择。拉伸、微光和墨滴相连给同一条指示线三种表现。<br>Tabs and filters share a moving indicator. Stretch, glow, and an ink bridge each change its character. |
| 003 | [文字逐字浮现](../../packages/web/content/effects/staggered-text/spec.ts) | S | 94 | 5 | 5 | 5 | 4 | 4 | 4 | 9 | 品牌短标题 | 标题和短句可按字或词出现。限制总延迟能照顾长标题，波幅和周期另调，也能暂停。<br>Reveal headlines by letter or word, cap the total delay, and tune or pause the wave independently. |
| 009 | [数字滚轴](../../packages/web/content/effects/digit-roller/spec.ts) | S | 93 | 5 | 5 | 5 | 4 | 3 | 5 | 4 | 实时订单计数 | 计数和金额变化能按位进位。整圈、错峰和总时长可以分别调出快速读数或开奖节奏。<br>Carry digits across places in a counter. Full turns, staggering, and timing can favor a quick read or a dramatic reveal. |
| 017 | [Dock 图标放大](../../packages/web/content/effects/dock-magnification/spec.ts) | S | 92 | 4 | 5 | 5 | 5 | 4 | 4 | 5 | 桌面创作工具栏 | 相邻图标随距离让位，半径、倍率和弹簧改变整排节奏。适合桌面工具栏与快捷入口。<br>On desktop toolbars, radius, scale, and spring settings shape how neighboring icons make room. |
| 016 | [3D 倾斜卡片](../../packages/web/content/effects/tilt-card/spec.ts) | S | 91 | 4 | 5 | 5 | 5 | 4 | 3 | 5 | 商品材质展示 | 透视、前景深度和弹簧可独立调整，山景前后层次鲜明。换成商品图需要准备分层素材。<br>Perspective, foreground depth, and springs give scenes depth. Product photos need separate layers for the same result. |
| 019 | [点赞粒子爆发](../../packages/web/content/effects/like-burst/spec.ts) | S | 91 | 5 | 5 | 4 | 5 | 3 | 4 | 4 | 社区内容点赞 | 点赞、收藏和达成目标都能用。弹跳和粒子扩散各有重点，数量和半径能控制画面密度。<br>Tune bounce and particle spread for likes, saves, or milestones. Count and radius control visual density. |
| 020 | [堆叠卡片滑动](../../packages/web/content/effects/swipe-stack/spec.ts) | S | 91 | 4 | 5 | 5 | 5 | 4 | 3 | 6 | 候选内容筛选 | 下一张随拖动补位，转角、层距与回弹决定手感。拖动距离和甩动速度分别控制换卡，接入要处理卡序。<br>The next card moves up as you swipe. Tune the stack, spring, and commit thresholds, then wire up deck order. |
| 061 | [流体渐变背景](../../packages/web/content/effects/mesh-gradient/spec.ts) | S | 91 | 5 | 5 | 4 | 5 | 3 | 4 | 3 | 产品官网首屏 | 漂移、缩放和模糊能调出柔和底色或大幅流动，适合首屏、封面和登录页。<br>Drift, scale, and blur range from a subtle wash to a bold backdrop for covers and landing pages. |
| 005 | [提交按钮三段变形](../../packages/web/content/effects/submit-button/spec.ts) | S | 90 | 5 | 5 | 4 | 4 | 4 | 4 | 5 | 表单提交 | 表单和保存操作都能复用。文字收拢后显示等待环，对勾描边与落定回弹可分别定时。<br>On submit or save, the label shrinks into a loading ring. Tune checkmark drawing and settling time separately. |
| 006 | [果冻开关](../../packages/web/content/effects/jelly-toggle/spec.ts) | S | 90 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | 智能设备开关 | 开关拖动时先拉伸再落位。形变量、时长和点击容差分开调，轻点和拖动都能照顾。<br>Stretch previews the switch state before release. Adjust stretch, timing, and tap tolerance separately. |
| 010 | [骨架屏流光](../../packages/web/content/effects/skeleton-shimmer/spec.ts) | S | 90 | 5 | 5 | 5 | 3 | 3 | 5 | 5 | 内容流首屏加载 | 列表、卡片都能用，可选整卡扫光或逐块错开。亮度和速度独立，长时间等待宜减弱高光。<br>Switch between one sweep and staggered blocks in lists or cards. Lower the brightness for longer waits. |

### A 级精品

| 编号 | 动效 | 等级 | 总分 | 广度 | 制作 | 调参 | 视觉 | 创意 | 接入 | 参数 | 典型场景 | 评分依据 / Review |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 054 | [弹性轮播](../../packages/web/content/effects/spring-carousel/spec.ts) | A | 88 | 5 | 5 | 4 | 4 | 3 | 4 | 3 | 商品图片轮播 | 惯性和吸附让换页明确。卡距、张数和刚度能一起改变下一张的露出与落位手感。<br>Inertia and snapping clarify page changes. Gap, count, and stiffness shape the peek and landing. |
| 062 | [极光背景](../../packages/web/content/effects/aurora-background/spec.ts) | A | 88 | 4 | 5 | 4 | 5 | 4 | 4 | 3 | 旅行活动专题 | 带高与层数能改变天际线层次，流动速度独立。适合旅行、活动和音乐专题。<br>Band height, layer count, and speed shape the skyline for travel, event, and music pages. |
| 023 | [多层滚动视差](../../packages/web/content/effects/scroll-parallax/spec.ts) | A | 87 | 4 | 5 | 4 | 5 | 4 | 3 | 4 | 旅行专题开场 | 速度比、位移和延迟让远近景有纵深，开场吸引力强。接入需要分层画面和滚动空间。<br>Speed ratio, travel, and lag create depth in a hero scene. Allow room to scroll and supply layered art. |
| 026 | [拖动加减](../../packages/web/content/effects/drag-stepper/spec.ts) | A | 87 | 4 | 5 | 4 | 4 | 5 | 4 | 3 | 购物车单手调量 | 拖过刻度才改数，回中前可反悔。触发距离、步长和回中时长能同时适配精调与快速加减。<br>Drag across ticks to change quantities. Threshold, step, and return time support quick jumps and fine control. |
| 058 | [购物车飞入](../../packages/web/content/effects/fly-to-cart/spec.ts) | A | 87 | 4 | 5 | 4 | 5 | 4 | 3 | 3 | 电商加入购物车 | 缩略图沿弧线落入目标，轨迹很容易追踪。高度、大小和时长独立，需测量起终点。<br>An adjustable arc carries a thumbnail to the cart. Measure both endpoints in the host layout. |
| 011 | [列表错落入场](../../packages/web/content/effects/stagger-list/spec.ts) | A | 86 | 5 | 5 | 4 | 3 | 3 | 5 | 5 | 搜索结果追加 | 搜索、消息和商品列表可共用。单行位移和错峰分开调，延迟上限避免长列表一直等。<br>Tune row travel and stagger separately. A delay cap keeps long feeds and search results responsive. |
| 012 | [浮层退场](../../packages/web/content/effects/toast-exit/spec.ts) | A | 86 | 5 | 5 | 4 | 3 | 3 | 5 | 5 | 后台连续通知 | 通知进退和停留可以分开控制。关闭一项后其余项补位，连续消息仍能看清顺序。<br>Separate entry, dwell, exit, and reflow controls make a queue of notices easy to follow. |
| 014 | [弹窗入场](../../packages/web/content/effects/modal-entrance/spec.ts) | A | 86 | 5 | 5 | 4 | 3 | 3 | 5 | 5 | 编辑信息弹窗 | 遮罩和面板可分别定时，位移与缩放决定入场力度。适合编辑、确认和登录弹窗。<br>Time the backdrop and panel independently. Travel and scale set the emphasis for edit, login, and confirmation dialogs. |
| 027 | [弹性滑块](../../packages/web/content/effects/elastic-slider/spec.ts) | A | 86 | 5 | 5 | 3 | 4 | 4 | 4 | 2 | 播放器音量调整 | 进度、音量和设置滑杆都能借用端点阻力。拉伸幅度和回弹时长能调出明显软硬差别。<br>Stretch and return timing change how firm the endpoints feel on volume, progress, and settings sliders. |
| 079 | [彩纸爆发](../../packages/web/content/effects/confetti-burst/spec.ts) | A | 86 | 4 | 5 | 4 | 5 | 3 | 4 | 3 | 课程结业庆祝 | 数量、范围与存活时长能从小范围庆祝调到满屏散开，适合完成任务和领奖。<br>Count, spread, and lifetime scale confetti from a small win to a milestone celebration. |
| 022 | [滚动卡片层叠](../../packages/web/content/effects/scroll-card-stack/spec.ts) | A | 85 | 4 | 5 | 4 | 4 | 4 | 4 | 3 | 作品集项目浏览 | 层距、后层缩放和滚动行程分别控制堆叠深度和翻页节奏，适合项目集或分步介绍。<br>Spacing, rear scale, and scroll distance shape depth and pacing for portfolios and walkthroughs. |
| 025 | [隐藏式导航栏](../../packages/web/content/effects/auto-hide-nav/spec.ts) | A | 85 | 5 | 5 | 4 | 3 | 3 | 4 | 3 | 移动阅读页 | 阅读、购物和信息流都能让出顶栏。触发距离抑制小幅反向滚动，收起和显示各自定时。<br>Free up space in feeds and stores. A threshold filters tiny reversals, with separate hide and show times. |
| 078 | [点击翻面卡片](../../packages/web/content/effects/flip-card-reveal/spec.ts) | A | 85 | 4 | 5 | 4 | 4 | 4 | 4 | 3 | 学习卡片翻答案 | 双面卡能装答案、详情或权益。透视、翻起高度和时长能独立改变翻面力度。<br>Perspective, lift, and timing shape two-sided cards for answers, details, or perks. |
| 206 | [噪声溶解](../../packages/web/content/effects/noise-dissolve/spec.ts) | A | 85 | 4 | 5 | 3 | 5 | 5 | 3 | 2 | 品牌专题昼夜切换 | 触点起始的溶解可以中途反向，边缘起伏和时长能调出不同质感。需配对两幅画面。<br>The dissolve reverses along the same edge. Tune roughness and time, and supply paired scenes. |
| 007 | [长按确认删除](../../packages/web/content/effects/hold-to-delete/spec.ts) | A | 84 | 4 | 5 | 4 | 4 | 3 | 5 | 3 | 删除本地草稿 | 进度环解释何时确认，提前松开可回退。按住和回退时长独立，适合需要二次确认的操作。<br>The ring shows when a hold will commit. Set hold and rollback times separately for actions that need confirmation. |
| 051 | [弹性底部抽屉](../../packages/web/content/effects/spring-bottom-sheet/spec.ts) | A | 84 | 4 | 5 | 4 | 4 | 4 | 3 | 3 | 地图地点详情 | 地图、播放器和详情页能共用多档停靠，刚度与阻尼改变松手后的跟随感。需协调内层滚动。<br>Snap points and springs suit maps and media sheets. Coordinate dragging with nested scrolling. |
| 055 | [复制成功变形](../../packages/web/content/effects/copy-confirmation/spec.ts) | A | 84 | 5 | 5 | 3 | 4 | 3 | 4 | 3 | 复制邀请码 | 邀请码、链接和代码都能就地确认复制。变形和停留各自定时，图标大小适配按钮。<br>Confirm a copied code or link in place. Morph and dwell times are independent of icon size. |
| 173 | [双栏移选器](../../packages/web/content/effects/transfer-list/spec.ts) | A | 84 | 4 | 5 | 4 | 4 | 4 | 3 | 5 | 成员分组与授权 | 成员沿弧线逐个跨栏，原栏同时补位。弧高、错峰和倾角可分别调整，大名单要处理滚动和不同的行高。<br>Members follow separate arcs as their old slots close. Tune lift, delay, and tilt. Longer lists need scroll and row measurements. |
| 004 | [液态玻璃按钮](../../packages/web/content/effects/liquid-glass-button/spec.ts) | A | 83 | 4 | 4 | 4 | 5 | 4 | 4 | 4 | 消息中心快捷入口 | 模糊和着色决定玻璃质感，回弹与高光让按压更明显。纯色背景很难衬出折射。<br>Tint and blur shape the glass. Press feedback and highlights stand out most against a varied background. |
| 032 | [纸扇色卡](../../packages/web/content/effects/color-fan/spec.ts) | A | 83 | 3 | 5 | 4 | 5 | 4 | 4 | 3 | 设计工具选色与手牌预览 | 扇形支点让色卡和手牌都能自然开合。角度改变展开密度，两种模式适合不同内容。<br>A shared pivot fans out swatches or cards. Angle controls spacing and the two modes serve different content. |
| 052 | [列表拖拽排序](../../packages/web/content/effects/reorder-list/spec.ts) | A | 83 | 5 | 5 | 3 | 4 | 3 | 3 | 3 | 播放队列排序 | 相邻条目先让位，落点容易预判。数量和间距方便试排版，回位节奏可调。<br>Neighbors make room before a drop. Count and gap test layout density, while return time shapes the motion. |
| 059 | [液态融合菜单](../../packages/web/content/effects/gooey-menu/spec.ts) | A | 83 | 4 | 4 | 4 | 5 | 4 | 4 | 3 | 移动端快捷操作 | 展开距离和模糊决定图标何时分离，节奏鲜明。工具多时要留出足够间距。<br>Spread and blur determine when menu icons separate. Leave extra space for larger tool sets. |
| 144 | [双向推入转场](../../packages/web/content/effects/page-slide/spec.ts) | A | 83 | 5 | 5 | 3 | 4 | 3 | 3 | 2 | 移动端多层设置 | 推入与返回保留层级方向，退场比例影响空间感。需与页面历史同步。<br>Exit ratio preserves a sense of depth in both directions. Sync transitions with navigation history. |
| 210 | [幕布预览菜单](../../packages/web/content/effects/curtain-menu/spec.ts) | A | 83 | 4 | 5 | 3 | 5 | 4 | 3 | 2 | 旅行目的地与作品集导航 | 预览、确认和取消各自清晰，错峰和幕布时长配合。适合短菜单，需为每个入口配图。<br>Preview, commit, and cancel stay distinct. Stagger and curtain time suit short menus with one image per entry. |
| 008 | [数字滚动](../../packages/web/content/effects/animated-number/spec.ts) | A | 82 | 5 | 5 | 3 | 3 | 3 | 5 | 4 | 仪表盘收入更新 | 报表、价格和计数器都适用。自适应时长照顾大幅跳数，小数位和千分位主要改变读数格式。<br>Adaptive timing handles large jumps in prices and counters. Decimal and grouping controls mostly affect formatting. |
| 015 | [圆形主题揭示](../../packages/web/content/effects/theme-reveal/spec.ts) | A | 82 | 4 | 5 | 3 | 4 | 4 | 5 | 3 | 网站主题切换 | 点击处向外扩散，过渡来源清楚。能改扩散起点和时长，降级淡入只在部分环境出现。<br>The reveal starts at the trigger. Origin and timing are adjustable, while the fade is a fallback. |
| 065 | [水波扰动背景](../../packages/web/content/effects/ripple-distortion/spec.ts) | A | 82 | 3 | 5 | 4 | 5 | 4 | 3 | 3 | 水景品牌展示 | 波纹叠加、振幅和衰减能表现不同水感。换场景要重新搭配反射画面。<br>Overlapping ripples, amplitude, and decay create distinct water effects. Adapt the reflection to the scene. |
| 066 | [滑动确认按钮](../../packages/web/content/effects/slide-to-confirm/spec.ts) | A | 82 | 4 | 5 | 4 | 4 | 3 | 3 | 3 | 确认高成本操作 | 锁环显示进度，到达阈值后松手确认，松手前仍可拉回。实际操作需等待业务回执。<br>The lock tracks progress. Pull back before release to cancel. Wait for the host app to confirm the actual result. |
| 076 | [左滑删除行](../../packages/web/content/effects/swipe-to-delete/spec.ts) | A | 82 | 4 | 5 | 4 | 4 | 3 | 3 | 3 | 收件箱整理 | 阈值与回弹分清露出操作和确认删除。适配收件箱或收藏列表时需处理手势冲突。<br>Threshold and return separate a peek from deletion. Coordinate gestures with scrolling lists. |
| 098 | [渐进清晰图片](../../packages/web/content/effects/progressive-image-blur/spec.ts) | A | 82 | 5 | 4 | 4 | 4 | 3 | 3 | 3 | 图库缩略图加载 | 模糊、缩放和清晰时长能匹配不同大小的图片。接入时需对齐实际加载完成时间。<br>Blur, scale, and reveal time fit different image sizes. Start the transition on actual image load. |
| 183 | [空档案引导](../../packages/web/content/effects/empty-library/spec.ts) | A | 82 | 3 | 4 | 5 | 5 | 4 | 4 | 5 | 新建工作区引导 | 夹内照片依次扇开，清空时倒序收回。可分别调整行程、角度、错峰与封面翻角，适合相册和工作区引导。<br>Photos fan out and tuck back in reverse. Tune travel, angle, stagger, and cover tilt for galleries and workspace onboarding. |
| 053 | [手风琴展开](../../packages/web/content/effects/accordion/spec.ts) | A | 81 | 5 | 5 | 3 | 3 | 3 | 4 | 3 | 帮助中心问答 | 问答、设置和目录都能跟随内容高度展开。条数与间距改变密度，动作以时长为主。<br>Variable heights work across FAQs, settings, and outlines. Count and gap mainly adjust density. |
| 077 | [指针拖尾](../../packages/web/content/effects/cursor-trail/spec.ts) | A | 81 | 3 | 4 | 5 | 5 | 4 | 3 | 6 | 创意展台与作品集演示 | 粒子与图片两种轨迹能分别调密度和节奏。图片旋转增加层次，正文上方容易遮挡。<br>Tune spacing and lifetime for particles or photos. Rotation adds depth, but trails can cover text. |
| 134 | [折叠侧边栏](../../packages/web/content/effects/collapsible-sidebar/spec.ts) | A | 81 | 5 | 5 | 3 | 3 | 3 | 4 | 2 | 后台导航收起 | 后台、编辑器和文档都能折叠导航。宽度与收起时长可调，图标位置保留。<br>Dashboards, editors, and docs can collapse navigation while keeping icons in place. Tune width and time. |
| 146 | [滚动缩小标题栏](../../packages/web/content/effects/collapsing-header/spec.ts) | A | 81 | 5 | 5 | 3 | 3 | 3 | 4 | 2 | 详情页长列表 | 长列表和详情页能把标题收进顶栏。字号与行程配合，滚动后仍保留页面位置。<br>Text size and travel collapse a heading into the top bar while keeping context in long lists. |
| 211 | [剪纸揭幕](../../packages/web/content/effects/scissor-reveal/spec.ts) | A | 81 | 3 | 5 | 3 | 5 | 5 | 4 | 2 | 电子贺卡与礼物揭晓 | 剪刀、纸缝和揭幕同步，可退回或点按完成。门槛和时长改变手感，适合贺卡和礼物。<br>Scissors and the seam move together. Adjust the threshold and time for cards and gifts, with cancel and tap options. |
| 057 | [输入错误抖动](../../packages/web/content/effects/input-error-shake/spec.ts) | A | 80 | 5 | 4 | 4 | 3 | 3 | 4 | 3 | 登录表单报错 | 报错位置明确，次数、幅度和总时长能调出轻微提醒或强烈警告。应同时给出原因。<br>Count, amplitude, and duration range from a nudge to a warning. Keep the error message visible. |
| 064 | [鼠标聚光网格](../../packages/web/content/effects/spotlight-grid/spec.ts) | A | 80 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 开发者官网背景 | 间距决定纹理，半径与强度决定指针照亮多大区域。桌面首屏和卡面都能借用。<br>Grid spacing sets the texture. Radius and intensity control the light on desktop headers and cards. |
| 067 | [自适应导航下拉菜单](../../packages/web/content/effects/adaptive-dropdown/spec.ts) | A | 80 | 4 | 5 | 3 | 4 | 4 | 3 | 3 | 多栏目网站导航 | 跨栏目时面板连续移动，宽度可配导航内容。实际菜单需要处理定位和焦点。<br>A shared panel follows navigation items. Size it for the content and wire up placement and focus. |
| 075 | [贴纸卷角](../../packages/web/content/effects/corner-peel/spec.ts) | A | 80 | 3 | 4 | 4 | 5 | 5 | 4 | 3 | 优惠券背面规则 | 卷角、行程和回弹能改变纸张手感，适合券面或贴纸。重要规则需另留入口。<br>Corner size, travel, and rebound give stickers a tactile peel. Keep essential terms easy to find. |
| 091 | [滚动进度线](../../packages/web/content/effects/scroll-progress-line/spec.ts) | A | 80 | 5 | 4 | 4 | 3 | 3 | 4 | 3 | 长文阅读 | 阅读页和分步教程通用。平滑程度改变跟随感，线宽和光晕可弱化存在感。<br>Smoothing adjusts tracking on reading pages and tutorials. Width and glow control emphasis. |
| 099 | [伸展图文面板](../../packages/web/content/effects/expanding-panels/spec.ts) | A | 80 | 4 | 5 | 3 | 4 | 4 | 3 | 3 | 案例集快速预览 | 展开后保留邻图，比例和时长能改变浏览密度。换图要检查窄幅裁切。<br>Neighbors stay visible as a panel expands. Tune their share and check narrow crops with new images. |
| 203 | [滚动小地图](../../packages/web/content/effects/scroll-minimap/spec.ts) | A | 80 | 4 | 5 | 3 | 4 | 4 | 3 | 2 | 长图手册与作品集定位 | 视窗框同时定位和预览，跳转可中止。列宽与时长能适配长图，需维护缩略图映射。<br>An interruptible jump links a viewport to a thumbnail strip. Tune width and timing, and map the thumbnails. |

### B 级优质

| 编号 | 动效 | 等级 | 总分 | 广度 | 制作 | 调参 | 视觉 | 创意 | 接入 | 参数 | 典型场景 | 评分依据 / Review |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 036 | [心情滑块](../../packages/web/content/effects/mood-slider/spec.ts) | B | 79 | 4 | 4 | 3 | 5 | 4 | 4 | 2 | 满意度问卷 | 表情与分数一起变化，弧度决定情绪强弱，适合问卷和满意度反馈。<br>The face tracks the rating. Curve depth controls expression for surveys and feedback. |
| 048 | [卡片展开详情](../../packages/web/content/effects/expandable-card/spec.ts) | B | 79 | 5 | 4 | 3 | 4 | 3 | 4 | 2 | 内容卡片预览 | 保留封面再展开详情，适合文章、商品与项目卡片。宽度和时长可调，长文案需处理换行。<br>The cover stays visible as details expand on product and story cards. Check wrapping at smaller widths. |
| 060 | [流光边框按钮](../../packages/web/content/effects/moving-border-button/spec.ts) | B | 79 | 5 | 4 | 3 | 4 | 3 | 4 | 3 | 营销页主按钮 | 边框能适配多种按钮，粗细和圆角决定光带轮廓，绕行周期控制速度。<br>Thickness and corner radius shape the light around a button. Period sets its speed. |
| 063 | [粒子连线背景](../../packages/web/content/effects/particle-network/spec.ts) | B | 79 | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 技术展台互动 | 速度与连线距离共同决定网络疏密，适合技术专题。放大画布后需控制粒子总量。<br>Speed and link distance shape the network. Check particle count on larger canvases. |
| 072 | [分段滑块](../../packages/web/content/effects/segmented-slider/spec.ts) | B | 79 | 4 | 5 | 3 | 4 | 3 | 4 | 3 | 视频画质选择 | 吸附使档位清楚，段数与高度可适配画质、速度等选择，回弹方式固定。<br>Snapping clarifies discrete choices such as quality and speed. Count and height adapt the layout. |
| 083 | [翻页字牌](../../packages/web/content/effects/split-flap-board/spec.ts) | B | 79 | 3 | 5 | 3 | 5 | 4 | 4 | 3 | 车站信息屏 | 翻转与错峰配合，有机械字牌的节奏。字符数适合短码和倒计时，长句难扫读。<br>Staggered flips evoke a mechanical board. Short codes and countdowns work better than sentences. |
| 138 | [密码显示切换](../../packages/web/content/effects/password-visibility/spec.ts) | B | 79 | 4 | 4 | 4 | 4 | 4 | 3 | 5 | 登录时查看密码 | 固定示例逐字揭示，眼睛图标的斜线转开，倒计时和失焦都能重新遮住。真实登录框还要保留输入和光标。<br>A fixed sample reveals character by character and masks on timeout or blur. Real sign-in fields also need input and caret handling. |
| 165 | [甘特排期图](../../packages/web/content/effects/gantt-schedule/spec.ts) | B | 79 | 3 | 5 | 4 | 4 | 4 | 3 | 4 | 项目排期调整 | 任务条能按天移动，拖动取消可复原，原位置淡影方便核对。五天示例尚未处理任务依赖。<br>Move tasks by whole days and cancel a drag. A ghost marks the previous slot. The five-day example omits task dependencies. |
| 199 | [目光追踪](../../packages/web/content/effects/gaze-tracking/spec.ts) | B | 79 | 4 | 4 | 3 | 5 | 4 | 4 | 2 | 吉祥物互动页 | 双眼独立跟随，范围和速度能调出不同表情，适合吉祥物、空状态和互动欢迎页。<br>Eyes track independently. Reach and timing change the expression on mascots and welcome pages. |
| 021 | [滚动文字点亮](../../packages/web/content/effects/scroll-text-reveal/spec.ts) | B | 78 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 长文重点引导 | 用亮度和模糊拉开已读与未读部分，过渡区域的宽度可单独调整。低对比度起点会影响长文阅读。<br>Blur, contrast, and transition width separate reading progress from the rest of the text. Keep the starting text legible. |
| 024 | [滚动缩放图片](../../packages/web/content/effects/scroll-image-zoom/spec.ts) | B | 78 | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 商品故事页首图 | 图片从圆角小窗铺满画面，比例和行程可配合版面调整。固定中心容易裁掉偏侧主体。<br>Scale and scroll distance frame a rounded image reveal. A fixed center can crop an off-center subject. |
| 081 | [渐变扫光文字](../../packages/web/content/effects/gradient-text-sweep/spec.ts) | B | 78 | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 促销标题 | 角度、带宽和速度改变扫光形状，适合标题和单个关键词，连续扫过会影响阅读。<br>Angle, width, and speed shape a gleam on headlines. Repeated passes can hurt readability. |
| 088 | [荧光笔高亮](../../packages/web/content/effects/text-sticker-highlight/spec.ts) | B | 78 | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 教程重点标注 | 高度和角度控制笔迹形状，刷过时长决定强调力度，适合教程、标题和引用。<br>Height, angle, and sweep time shape a marker stroke for lessons, headings, and quotes. |
| 089 | [弹性跟随提示](../../packages/web/content/effects/spring-tooltip/spec.ts) | B | 78 | 4 | 5 | 3 | 4 | 3 | 3 | 3 | 图标工具栏 | 跨图标时气泡连续跟随，箭头和间距能适配工具栏。接入要处理边缘碰撞。<br>A tooltip follows icons as a group. Tune the gap and arrow, then handle viewport edges. |
| 090 | [筛选重排卡片墙](../../packages/web/content/effects/masonry-filter/spec.ts) | B | 78 | 4 | 5 | 3 | 4 | 3 | 3 | 3 | 素材库筛选 | 筛选后仍能追踪保留项。间距与数量能预览不同密度，需要稳定的卡片标识。<br>Follow surviving cards through a filter change. Count and spacing preview density. Use stable item IDs. |
| 094 | [滚动开幕帘](../../packages/web/content/effects/scroll-curtain-reveal/spec.ts) | B | 78 | 3 | 4 | 4 | 5 | 4 | 4 | 3 | 剧院开票活动 | 片数、开缝和斜边能做出多种揭幕轮廓，适合舞台、活动和新品亮相。<br>Panel count, gap, and slant shape curtain reveals for performances and launches. |
| 141 | [黑胶唱片播放器](../../packages/web/content/effects/vinyl-player/spec.ts) | B | 78 | 3 | 5 | 3 | 5 | 4 | 3 | 2 | 音乐播放页 | 唱臂落下与唱片转动互相呼应，角度和转速容易试出差别。真实播放器要同步播放状态。<br>Arm angle and spin speed work together. Connect the record to actual playback state. |
| 142 | [图片悬停变焦](../../packages/web/content/effects/hover-zoom/spec.ts) | B | 78 | 4 | 5 | 3 | 4 | 3 | 3 | 2 | 电商商品细节预览 | 放大中心跟着指针，倍率与时长适合商品或作品细节。需高清原图和触屏入口。<br>Zoom follows the pointer. Scale and timing suit products and artwork with high-resolution sources. |
| 155 | [状态徽标切换](../../packages/web/content/effects/status-badges/spec.ts) | B | 78 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 工单状态切换 | 轨道串起三个审核阶段。位置、图标、颜色和建议一起切换，可调跃起高度与光圈范围。<br>The marker, icon, color, and next action follow three review stages. Tune the hop and halo separately. |
| 172 | [快速跳页](../../packages/web/content/effects/page-jump/spec.ts) | B | 78 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 文献分页跳转 | 缩略图随前后方向转入，刻度、页码和箭头可以互相切换。远距离跳转时仍能找到落点。<br>The thumbnail turns with the page direction. Ticks, input, and arrows stay in sync even across distant jumps. |
| 197 | [静音记忆滑杆](../../packages/web/content/effects/mute-memory/spec.ts) | B | 78 | 3 | 4 | 5 | 4 | 4 | 3 | 5 | 播放器静音恢复 | 静音时波形收拢，轨道和文字都保留恢复值。波形高度与间隔可调，接入播放器需同步实际音量。<br>Muting folds the waveform while the track and label retain the restore level. Tune height and delay, then bind real volume. |
| 201 | [撕取票根](../../packages/web/content/effects/tear-off-ticket/spec.ts) | B | 78 | 3 | 5 | 3 | 5 | 4 | 3 | 2 | 电子票核销演示 | 齿孔与拖动同步，拉回可取消。距离和时长决定撕取感，核销仍要接服务端回执。<br>Perforations follow a reversible drag. Distance and time shape the tear. Confirm actual redemption on the server. |
| 069 | [文字粒子聚散](../../packages/web/content/effects/particle-text/spec.ts) | B | 77 | 3 | 4 | 4 | 5 | 4 | 3 | 3 | 发布会品牌揭晓 | 密度、散开距离和聚合时长能改变揭晓节奏。稀疏时依赖底字保持可读。<br>Particle density, spread, and timing shape a logo reveal. Sparse settings need a readable base. |
| 071 | [弹性标签指示条](../../packages/web/content/effects/elastic-tabs/spec.ts) | B | 77 | 5 | 4 | 3 | 4 | 2 | 4 | 3 | 选项卡切换 | 标签间距和拉伸决定横移节奏。适用面广，和 013 的弹性模式接近。<br>Spacing and stretch shape tab changes. The elastic mode in 013 covers similar ground. |
| 038 | [弹性复选框](../../packages/web/content/effects/spring-checkbox/spec.ts) | B | 76 | 5 | 4 | 3 | 3 | 3 | 4 | 2 | 待办清单 | 勾选、划线与进度同步。收缩和时长能改变确认力度，适合清单、设置和多选。<br>Checks, strikethroughs, and progress move together. Tune compression and timing across lists and settings. |
| 040 | [拉绳灯开关](../../packages/web/content/effects/pull-cord-switch/spec.ts) | B | 76 | 3 | 4 | 3 | 5 | 5 | 4 | 2 | 智能家居灯控 | 拉绳跨过阈值才切灯，光线和开关一同回应。适合灯控或趣味主题切换。<br>Pull past a threshold to switch the light. The cord and glow make a memorable theme toggle. |
| 049 | [方向揭幕](../../packages/web/content/effects/directional-reveal/spec.ts) | B | 76 | 4 | 4 | 3 | 4 | 4 | 4 | 2 | 作品集说明层 | 遮罩沿指针方向揭开，行程决定露出节奏。适合桌面作品集和商品说明层。<br>The mask follows the approach direction. Travel and timing suit desktop galleries and product overlays. |
| 050 | [搜索框展开](../../packages/web/content/effects/expanding-search/spec.ts) | B | 76 | 5 | 4 | 3 | 3 | 3 | 4 | 2 | 移动导航搜索 | 顶栏搜索能在图标和输入框之间切换，宽度与时长兼顾窄屏，造型变化有限。<br>Width and timing adapt the search field to narrow headers. Its visual range is modest. |
| 073 | [描边勾选复选框](../../packages/web/content/effects/draw-checkbox/spec.ts) | B | 76 | 5 | 4 | 3 | 3 | 3 | 4 | 3 | 任务完成确认 | 逐笔打勾和点击放大能分别调节，清单、设置和表单可用，和 038 侧重点不同。<br>Stroke timing and tap scale suit forms and lists. The drawing motion sets it apart from 038. |
| 074 | [环形进度](../../packages/web/content/effects/radial-progress/spec.ts) | B | 76 | 5 | 4 | 3 | 3 | 3 | 4 | 3 | 资料完成度 | 直径、线宽与时长适配多种进度展示。真实任务需要绑定外部进度。<br>Diameter, stroke, and time fit a range of indicators. Real tasks need a progress source. |
| 080 | [步骤条推进](../../packages/web/content/effects/progress-steps/spec.ts) | B | 76 | 4 | 5 | 3 | 3 | 3 | 4 | 3 | 分步结账 | 连线与节点能指明前进或返回。步数、尺寸方便套用不同流程，节奏主要靠时长。<br>Lines and nodes show forward and backward steps. Count and size adapt checkout and setup flows. |
| 095 | [滚动数字步骤](../../packages/web/content/effects/scroll-number-steps/spec.ts) | B | 76 | 4 | 5 | 3 | 3 | 3 | 4 | 3 | 分步操作教程 | 阈值决定段落在哪切换，翻字时长控制节奏。适合教程、时间线和流程说明。<br>Set when the number changes and how quickly it flips for tutorials, timelines, and guides. |
| 100 | [浮动标签输入框](../../packages/web/content/effects/floating-label-input/spec.ts) | B | 76 | 5 | 4 | 3 | 3 | 3 | 4 | 3 | 移动表单输入 | 上浮距离和字号可适配注册、搜索与结账表单，填完后仍能辨认字段。<br>Travel and font size adapt labels to signup and checkout fields. Labels remain visible after entry. |
| 115 | [图标形态切换](../../packages/web/content/effects/icon-morph/spec.ts) | B | 76 | 5 | 4 | 3 | 3 | 3 | 4 | 2 | 移动菜单开合 | 菜单开关与关闭图标能顺畅互换，交叉角度和时长适配导航与工具栏。<br>Angle and timing adapt the menu-to-close transition to navigation and toolbars. |
| 120 | [收藏书签](../../packages/web/content/effects/bookmark-toggle/spec.ts) | B | 76 | 5 | 4 | 3 | 3 | 3 | 4 | 2 | 阅读列表收藏 | 填色保留收藏状态，弹起距离与时长强调本次操作。适合文章、商品和地点。<br>Fill preserves the saved state. Jump height and timing emphasize saving a story, product, or place. |
| 140 | [图片百叶窗切换](../../packages/web/content/effects/image-blinds/spec.ts) | B | 76 | 4 | 4 | 3 | 4 | 4 | 4 | 2 | 展览图集切换 | 条带数量决定切换密度，时长控制翻转节奏。适合展览和专题轮播。<br>Strip count and timing pace a shutter transition for galleries and feature carousels. |
| 186 | [靠边悬浮键](../../packages/web/content/effects/edge-dock/spec.ts) | B | 76 | 4 | 4 | 3 | 4 | 4 | 4 | 2 | 地图悬浮工具 | 松手后吸向最近边缘，留白与时长能适配地图、画布和悬浮帮助入口。<br>A floating button snaps to the nearest edge. Tune inset and timing for maps, canvases, and help. |
| 018 | [文字解码](../../packages/web/content/effects/text-scramble/spec.ts) | B | 75 | 3 | 4 | 4 | 4 | 4 | 4 | 3 | 科技发布会标题 | 字符占比、刷新频率和还原时长各有作用，科技短标题有记忆点，长句阅读会受干扰。<br>Noise density, refresh rate, and reveal time suit short tech headlines. Longer text is harder to read. |
| 028 | [下拉刷新](../../packages/web/content/effects/pull-to-refresh/spec.ts) | B | 75 | 4 | 5 | 3 | 3 | 3 | 3 | 2 | 信息流刷新 | 箭头、释放和等待衔接清楚。能调触发与复位，接入信息流还要处理滚动边界及请求状态。<br>The arrow signals when to release. Tune threshold and reset time, then connect scroll limits and request state. |
| 082 | [打字机对话](../../packages/web/content/effects/typewriter-dialog/spec.ts) | B | 75 | 4 | 4 | 4 | 3 | 3 | 4 | 3 | 会话流程演示 | 打字、退格和停顿分别定时，适合演示对话和短文案。已有内容宜允许跳过。<br>Set typing, deletion, and pause times independently for short conversations. Let readers skip long text. |
| 093 | [滚动驱动横向画廊](../../packages/web/content/effects/scroll-gallery-drift/spec.ts) | B | 75 | 4 | 4 | 3 | 4 | 4 | 3 | 3 | 横向作品集 | 竖向滚动推进横向图集，比例和间距能控制露出量。页面要预留足够滚动距离。<br>Vertical scrolling moves a gallery sideways. Ratio and gap control the peek. Reserve enough scroll space. |
| 148 | [加载完成过渡](../../packages/web/content/effects/skeleton-to-content/spec.ts) | B | 75 | 5 | 4 | 3 | 3 | 3 | 3 | 2 | 用户资料载入 | 头像和文字错开出现，时间与间隔可调。接入要配合占位区尺寸和数据载入。<br>Stagger and timing pace profile content. Match the placeholder geometry and actual load event. |
| 178 | [双向单位换算](../../packages/web/content/effects/unit-converter/spec.ts) | B | 75 | 3 | 4 | 4 | 4 | 4 | 4 | 4 | 尺寸单位换算 | 双向换算即时更新，停笔后只抬起结果。可调停顿与精度，标尺预览限于 30 厘米。<br>The result updates instantly and lifts only after typing stops. Tune the pause and precision. The ruler covers 30 cm. |
| 202 | [十字线揭图](../../packages/web/content/effects/crosshair-reveal/spec.ts) | B | 75 | 4 | 4 | 3 | 4 | 4 | 3 | 2 | 插画线稿与成稿对照 | 双轴选区能按网格复现落点，网格和吸附时间改变精度。需准备位置对齐的两张图。<br>Grid and snap time control a repeatable two-axis reveal. Supply two aligned images. |
| 042 | [全息镭射卡片](../../packages/web/content/effects/holographic-card/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 数字会员卡 | 移动反光能表现会员卡材质，强度与时长能调轻重，适合票卡或收藏品展示。<br>Moving highlights suggest a foil finish on passes and collectibles. Tune intensity and timing. |
| 046 | [图片对比滑块](../../packages/web/content/effects/image-comparison/spec.ts) | B | 74 | 4 | 5 | 2 | 4 | 3 | 3 | 2 | 修图前后比较 | 彩色和黑白图层保持对齐，分界线靠近标签时标签淡出。到达边缘仍可抓住手柄。<br>The color and monochrome layers stay aligned. Labels fade near the divider and the handle stays reachable at either edge. |
| 070 | [可变字体跟随](../../packages/web/content/effects/variable-font-hover/spec.ts) | B | 74 | 3 | 4 | 4 | 4 | 4 | 3 | 3 | 字体展示页 | 字重和字宽随指针变化，能突出字形差别。换字库前需检查可用字轴与排版。<br>Weight and width follow the pointer. Check supported axes and line fit when changing fonts. |
| 086 | [滑动下划线链接](../../packages/web/content/effects/moving-underline-links/spec.ts) | B | 74 | 5 | 4 | 3 | 3 | 2 | 4 | 3 | 网站链接导航 | 正文链接和导航可共用，线宽、间距容易匹配字号，滑动路径固定。<br>Use the underline in navigation or body links. Gap and thickness track type size, with a fixed path. |
| 087 | [轮换词槽](../../packages/web/content/effects/rotating-word-slot/spec.ts) | B | 74 | 4 | 4 | 3 | 4 | 3 | 4 | 3 | 首页多场景口号 | 停留与切换分开定时，能控制口号节奏。词条过多时读者要等下一轮。<br>Separate dwell and slide times pace a headline. Too many words make readers wait for a repeat. |
| 106 | [悬挂工牌](../../packages/web/content/effects/hanging-badge/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 活动嘉宾页 | 摆角和时长能表现吊牌重量，活动页和个人名片容易出效果，布局需要留出摆动空间。<br>Angle and timing suggest a badge’s weight. Leave room for it to swing on event and profile pages. |
| 133 | [交互粒子漩涡](../../packages/web/content/effects/particle-vortex/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 科技展互动背景 | 漩涡跟随指针，粒子数与周期可调。半径固定，适合展台或活动背景。<br>A vortex follows the pointer on exhibit pages. Count and period vary within a fixed radius. |
| 135 | [底部导航凸起](../../packages/web/content/effects/raised-tab-bar/spec.ts) | B | 74 | 4 | 4 | 3 | 4 | 3 | 4 | 2 | 手机底部导航 | 抬升与时长能突出当前栏目，小幅移动更适合高频切换的底部导航。<br>Height and time emphasize an active tab. Keep travel small when switching frequently. |
| 139 | [星级评分](../../packages/web/content/effects/star-rating/spec.ts) | B | 74 | 4 | 4 | 3 | 4 | 3 | 4 | 2 | 商品评价 | 预览与确认可以分辨，错峰和时长能调出依次点亮的节奏，适合商品和服务评价。<br>Stagger and duration pace each star. Preview and committed ratings stay distinct. |
| 159 | [快捷键录制](../../packages/web/content/effects/shortcut-recorder/spec.ts) | B | 74 | 3 | 4 | 4 | 4 | 4 | 3 | 4 | 编辑器键位绑定 | 修饰键按顺序落下，间隔和倾角改变敲击感，触屏可试按。实际编辑器还需检查快捷键冲突。<br>Keycaps land in press order with adjustable timing and tilt. Touch users can try a sample. Editors still need shortcut conflict checks. |
| 164 | [修订对比](../../packages/web/content/effects/revision-diff/spec.ts) | B | 74 | 3 | 4 | 4 | 4 | 4 | 3 | 4 | 协作文稿版本审阅 | 同一句里的删改日期能移到两栏，原文与修订各有标记。间距和错峰可调，长段落需重新测量。<br>Dates move from one sentence into labeled columns. Adjust gaps and stagger. Longer passages need layout measurements. |
| 180 | [权限矩阵](../../packages/web/content/effects/permission-matrix/spec.ts) | B | 74 | 3 | 4 | 4 | 4 | 4 | 3 | 4 | 后台权限配置 | 逐行描勾，撤销时倒序收起。列头能分辨部分或全部选中，接入时仍要校验实际权限。<br>Checks draw in sequence and clear in reverse. Headers show partial selection. Enforce real permissions separately. |
| 190 | [镜头光圈](../../packages/web/content/effects/aperture-control/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 摄影教学与模拟器 | 叶片联动直观呈现孔径，角度和时长能改变开合观感，适合摄影教学和模拟器。<br>Linked blades illustrate aperture for photography lessons. Tune rotation and opening time. |
| 192 | [日出时钟](../../packages/web/content/effects/sunrise-clock/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 日照时间预览 | 太阳、时间与天空同步，行程和时长改变昼夜节奏。适合天气或光照展示。<br>Sun, sky, and time move together. Travel and duration pace daylight in weather displays. |
| 204 | [棱镜流体标题](../../packages/web/content/effects/prismatic-headline/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 展览主视觉与品牌标题 | 颜色留在笔画内，半径与渐隐改变拖动痕迹。短标题醒目，正文不适合持续变色。<br>Color stays inside the lettering. Radius and fade time shape a trail for short headlines. |
| 205 | [悬挂画廊](../../packages/web/content/effects/hanging-gallery/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 版画与明信片作品集 | 挂点、摆角和回摆让图组有重量感，适合画廊和明信片，连续浏览时宜减弱摆幅。<br>Pivots and swing timing give artwork weight. Reduce the angle for rapid browsing. |
| 207 | [唱片轮播](../../packages/web/content/effects/disc-carousel/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 专辑封面选择 | 圆形封面转向正面，倾角与归位时长改变立体感。裁切不利于文字密集的封面。<br>Tilt and return timing bring album covers forward. Round crops can obscure text-heavy artwork. |
| 208 | [蓄力方块](../../packages/web/content/effects/voxel-burst/spec.ts) | B | 74 | 3 | 4 | 3 | 5 | 4 | 4 | 2 | 游戏成就与互动徽章 | 进度环和方块收紧一起蓄力，两段时长能控制反差。恢复后缺少领取结果标记。<br>The ring and cube build tension. Two timings control the burst, but the reset needs a reward cue. |
| 097 | [套餐单选卡片](../../packages/web/content/effects/animated-plan-cards/spec.ts) | B | 73 | 4 | 4 | 3 | 4 | 3 | 3 | 3 | 订阅套餐选择 | 展开和上浮突出当前套餐。能调节奏和卡片数，横向核对多档权益仍需切换。<br>Lift and expansion emphasize a chosen plan. Comparing benefits still takes several selections. |
| 105 | [3D 环形画廊](../../packages/web/content/effects/ring-gallery/spec.ts) | B | 73 | 3 | 4 | 3 | 5 | 4 | 3 | 2 | 展品环形浏览 | 正面吸附和环绕很抓眼，半径决定透视感。背面内容不易发现，需安排展品顺序。<br>A carousel snaps exhibits to the front. Radius shapes depth, and items at the rear are easy to miss. |
| 113 | [遮罩页面转场](../../packages/web/content/effects/page-wipe/spec.ts) | B | 73 | 4 | 4 | 3 | 4 | 3 | 3 | 2 | 作品集章节切换 | 遮罩停留和进退节奏独立，适合章节切换。页面载入要与遮挡时机协调。<br>Separate hold and transition times suit chapter changes. Coordinate the mask with page readiness. |
| 121 | [卡片拆解](../../packages/web/content/effects/exploded-card/spec.ts) | B | 73 | 3 | 4 | 3 | 5 | 4 | 3 | 2 | 产品结构拆解 | 层距和时长能讲清组装顺序，拆开的轮廓醒目。每件产品要单独准备图层。<br>Separation and timing reveal a product’s construction. Prepare a layer for each part. |
| 150 | [多选批量操作栏](../../packages/web/content/effects/bulk-action-bar/spec.ts) | B | 73 | 4 | 4 | 3 | 4 | 3 | 3 | 2 | 相册批量管理 | 选中后工具栏浮起，清空即退出。距离与时长可配相册和文件列表，需同步选中项。<br>Lift and timing suit photo and file lists. Keep the toolbar in sync with selection. |
| 175 | [星级分布](../../packages/web/content/effects/rating-distribution/spec.ts) | B | 73 | 3 | 4 | 4 | 4 | 3 | 4 | 4 | 商城评分统计 | 星级、条宽和短评一起响应筛选，增厚与滑入可分别调节。当前每档只展示一条示例。<br>Star filters update the bar and matching comment. Tune thickness and entry separately. Each rating has one sample review. |
| 212 | [滚动边缘折射](../../packages/web/content/effects/scroll-refraction/spec.ts) | B | 73 | 3 | 4 | 3 | 5 | 4 | 3 | 2 | 艺术展览长卷 | 色散与行程强化画卷流动，切回原图保留位置。适合插画，边缘细节不宜承载正文。<br>Dispersion and travel animate illustrated scrolls. The original view keeps position. Leave text away from the edges. |
| 131 | [漂浮光斑](../../packages/web/content/effects/floating-bokeh/spec.ts) | B | 72 | 4 | 4 | 3 | 4 | 2 | 4 | 2 | 节日背景 | 柔焦和周期能做出节庆或柔和背景，画面适用面广，和 061 接近。<br>Softness and speed suit many backdrops. The result overlaps with 061. |
| 137 | [数字步进器](../../packages/web/content/effects/number-stepper/spec.ts) | B | 72 | 4 | 5 | 2 | 3 | 3 | 4 | 2 | 购物数量调整 | 连点时数字沿增减方向更新。步长决定取值，动效主要靠时长，手势变化少于 026。<br>Digits follow the step direction. Step size changes values, with fewer gesture options than 026. |
| 169 | [多选下拉框](../../packages/web/content/effects/multi-select-menu/spec.ts) | B | 72 | 5 | 4 | 2 | 3 | 3 | 4 | 2 | 大量条件筛选 | 筛选、标签和成员选择都可用。参数主要控制菜单浮入，逐项勾选的变化少。<br>Filters and member pickers can reuse the menu. Controls mainly affect its entrance. |
| 171 | [设备运行记录](../../packages/web/content/effects/uptime-history/spec.ts) | B | 72 | 3 | 4 | 4 | 4 | 3 | 3 | 4 | 监控台按日查故障 | 切换设备后仍选中同一天，七根柱子依次变化，阈值线、柱色和告警文字互相印证。接入时需提供真实数据。<br>Switching devices preserves the selected day as the bars update in sequence. A target line, color, and text flag low uptime. Connect actual readings for deployment. |
| 029 | [磁吸旋钮](../../packages/web/content/effects/magnetic-knob/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 2 | 音频增益调节 | 指针连续跟手，刻度、读数和底部指示灯同时预览档位，松手吸附。刻度跨度决定相邻档位的转角。<br>The needle tracks the pointer while ticks, digits, and lights preview the nearest stop. The sweep determines spacing. |
| 031 | [购物车数量更新](../../packages/web/content/effects/cart-updates/spec.ts) | B | 71 | 4 | 4 | 3 | 3 | 3 | 4 | 2 | 外卖选购 | 加入后展开，归零后收起。宽度与时长适合调整列表密度，主要用于数量选择。<br>The counter expands on add and folds at zero. Width and time adapt it to dense ordering lists. |
| 043 | [趋势图查数](../../packages/web/content/effects/trend-inspector/spec.ts) | B | 71 | 4 | 5 | 2 | 3 | 3 | 3 | 2 | 数据报表查数 | 标记贴近数据点，查数清楚。半径偏重外观，真实图表还要同步坐标和数据。<br>A marker follows nearby data points. Radius is mostly cosmetic, and real charts need coordinate mapping. |
| 045 | [展开式通知胶囊](../../packages/web/content/effects/expandable-status-pill/spec.ts) | B | 71 | 4 | 3 | 3 | 4 | 4 | 4 | 2 | 消息中心未读预览 | 胶囊在原位展开，可调宽度和节奏。连续读完消息后，收起过程还不够清楚。<br>The capsule expands in place with adjustable width and timing. Its final collapse needs a clearer cue. |
| 047 | [径向菜单](../../packages/web/content/effects/radial-menu/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 2 | 画布快捷工具 | 围绕触发点展开，半径和速度能适配不同工具数量。圆周排布需要预留边缘空间。<br>Tools fan around a trigger. Tune radius and speed, and allow room near the edges. |
| 068 | [标签输入与删除](../../packages/web/content/effects/animated-tag-input/spec.ts) | B | 71 | 4 | 4 | 3 | 3 | 3 | 4 | 3 | 多人收件框 | 收件人、标签和筛选项都能补位。间距与上限主要改变容量，入场节奏可调。<br>Tags reflow in recipient lists and filters. Gap and limit mostly affect capacity. |
| 085 | [指针反色文字](../../packages/web/content/effects/cursor-invert-text/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 3 | 设计节互动海报 | 半径和柔化能改变反色边界，海报上很醒目。依赖指针，正文可用范围小。<br>Radius and softness shape an inverted spotlight for posters. Pointer dependence limits use in body text. |
| 092 | [滚动速度倾斜](../../packages/web/content/effects/scroll-velocity-skew/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 3 | 作品集滚动装饰 | 倾斜和衰减能突出滚动速度。适合短列表，快速滚动时会影响文字辨识。<br>Tilt and decay convey scroll speed on short lists. Fast motion reduces text clarity. |
| 096 | [波浪路径进度](../../packages/web/content/effects/scroll-squiggle-progress/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 3 | 音频故事阅读 | 波长与振幅能改变路径形状，适合声音专题，普通进度更适合直线。<br>Wavelength and amplitude shape progress for audio stories. A straight line is easier to estimate. |
| 102 | [无限文字跑马灯](../../packages/web/content/effects/infinite-marquee/spec.ts) | B | 71 | 4 | 4 | 3 | 3 | 3 | 4 | 2 | 合作品牌展示 | 品牌墙和公告可用间距与周期调节阅读密度，查找指定内容时需要暂停。<br>Spacing and loop time suit logos and notices. Provide a pause for readers looking for one item. |
| 111 | [纵向滚动转横向画廊](../../packages/web/content/effects/horizontal-scroll-gallery/spec.ts) | B | 71 | 4 | 4 | 3 | 4 | 2 | 3 | 2 | 全屏图片叙事 | 间距与行程适合整屏画面，滚动方式与 093 相似，需处理页面滚动衔接。<br>Gap and travel suit full-screen images. The scroll handoff needs care and resembles 093. |
| 116 | [订阅铃铛](../../packages/web/content/effects/notification-bell/spec.ts) | B | 71 | 4 | 4 | 3 | 3 | 3 | 4 | 2 | 开启通知 | 铃身和铃舌错开摆动，金色和红点保留开启状态。真实提醒需接入订阅设置。<br>The clapper trails the bell. Gold and a red dot mark the active state. Connect real subscription settings separately. |
| 119 | [点击水波纹](../../packages/web/content/effects/click-ripple/spec.ts) | B | 71 | 5 | 3 | 3 | 3 | 3 | 4 | 2 | 触屏按钮反馈 | 按钮和列表都可显示触点，直径和时长可调。连点时共用一圈波纹，反馈会中断。<br>Diameter and time adapt ripples to buttons and lists. Rapid taps interrupt the single ripple. |
| 123 | [卡片洗牌](../../packages/web/content/effects/card-shuffle/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 2 | 学习卡堆轮换 | 顶牌抽出再回到底部，层次连贯。抽出距离和时长适合复习卡与轮换内容。<br>The top card returns underneath. Tune distance and timing for flashcards and rotating content. |
| 132 | [流动等高线](../../packages/web/content/effects/animated-contours/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 2 | 地理专题背景 | 起伏与周期形成地形轮廓，适合地图主题装饰，无法读出真实高程。<br>Height and period create a terrain motif for map pages without encoding elevation data. |
| 188 | [视图翻面键](../../packages/web/content/effects/view-flip/spec.ts) | B | 71 | 4 | 4 | 2 | 4 | 4 | 3 | 2 | 文件视图切换 | 网格和列表保留图片关系，切换清楚。圆角只影响外观，接入要保持条目标识。<br>Images stay related across grid and list views. Corners are cosmetic. Preserve stable item IDs. |
| 200 | [字面受压](../../packages/web/content/effects/type-pressure/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 2 | 互动字体海报 | 局部压扁让短标题有触感，幅度和恢复时长能改变力度。长句会影响阅读。<br>Local compression gives short headlines a tactile press. Adjust depth and recovery time for legibility. |
| 209 | [裂纹标题](../../packages/web/content/effects/fractured-type/spec.ts) | B | 71 | 3 | 4 | 3 | 4 | 4 | 4 | 2 | 活动海报标题 | 裂纹跟随指针并可固定，宽度决定切面强度。切开笔画会降低短标题辨识度。<br>A movable crack can be pinned. Width emphasizes the cut at the cost of headline legibility. |
| 037 | [翻月日历](../../packages/web/content/effects/month-picker/spec.ts) | B | 70 | 4 | 4 | 3 | 3 | 3 | 3 | 2 | 预约日期选择 | 方向说明翻到哪个月，距离和时长能配合紧凑布局，接入要同步日期与选中状态。<br>Travel and timing clarify month changes in compact calendars. Keep dates and selection in sync. |
| 039 | [环形计时器](../../packages/web/content/effects/ring-timer/spec.ts) | B | 70 | 3 | 5 | 2 | 4 | 3 | 4 | 2 | 专注计时 | 刻度同时显示设定值和剩余时间，分钟步长主要影响输入，计时表现可调项少。<br>One dial sets a timer and shows time left. Minute steps mainly change input precision. |
| 110 | [Bento 网格展开](../../packages/web/content/effects/expandable-bento-grid/spec.ts) | B | 70 | 4 | 3 | 3 | 4 | 4 | 3 | 2 | 控制台指标展开 | 网格权重改变主次关系，邻格仍可见。缺少多种真实内容来检验展开后的排版。<br>Grid weights preserve neighboring tiles. More varied content would show how expanded panels handle text. |
| 143 | [滚动分镜切换](../../packages/web/content/effects/scroll-story/spec.ts) | B | 70 | 4 | 3 | 3 | 4 | 4 | 3 | 2 | 新闻长文配图 | 滚动行程和淡化区间能控制章节节奏，交接时两层标题可能互相遮挡。<br>Travel and fade range pace illustrated chapters. Titles can overlap at the handoff. |
| 149 | [可撤销删除](../../packages/web/content/effects/undo-delete/spec.ts) | B | 70 | 5 | 3 | 3 | 3 | 3 | 3 | 2 | 删除待办并撤回 | 滑出与撤回方向一致，单行演示看不到多项补位。需接入撤销期限与列表状态。<br>A row slides back on undo. One row cannot show reflow. Connect the undo window and list state. |
| 168 | [波形定位播放](../../packages/web/content/effects/waveform-seek/spec.ts) | B | 70 | 3 | 4 | 3 | 4 | 4 | 3 | 2 | 播客定位与剪辑 | 拖动时暂停计时并放大游标附近的波形，取消可恢复原位置。接入播放器时需同步真实音频。<br>Seeking pauses the timer and magnifies nearby bars. Cancel to restore the previous position. Sync to real audio in a player. |
| 179 | [多步骤表单](../../packages/web/content/effects/multi-step-form/spec.ts) | B | 70 | 5 | 3 | 3 | 3 | 3 | 3 | 2 | 注册与问卷填写 | 前进与返回方向清楚，适合注册和问卷。旧步骤退场衔接还需补齐。<br>Opposite directions suit signup and surveys. The outgoing step needs a smoother handoff. |
| 194 | [雷达扫描](../../packages/web/content/effects/radar-sweep/spec.ts) | B | 70 | 3 | 4 | 3 | 4 | 4 | 3 | 2 | 附近设备发现 | 光束扫过目标后回波扩散并衰减，暂停保留角度。减少动态效果时可单步查看。真实发现结果需另外接入。<br>Echoes expand and fade behind the beam. Pause to hold a bearing or step with reduced motion. Real discovery data needs a separate connection. |
| 198 | [分贝指针表](../../packages/web/content/effects/decibel-meter/spec.ts) | B | 70 | 3 | 4 | 3 | 4 | 4 | 3 | 2 | 音频增益监视 | 指针和峰值灯配合，角度和时长影响读数速度。实际监视要接入音量采样。<br>A needle and peak light work together. Tune angle and time, then supply actual level samples. |

### C 级待打磨

| 编号 | 动效 | 等级 | 总分 | 广度 | 制作 | 调参 | 视觉 | 创意 | 接入 | 参数 | 典型场景 | 评分依据 / Review |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 030 | [双环区间](../../packages/web/content/effects/range-slider/spec.ts) | C | 69 | 4 | 4 | 2 | 4 | 3 | 3 | 2 | 电商价格筛选 | 双把手和高亮区同步，适合区间筛选。间距和步长都在限制取值，轨迹本身变化少。<br>Two handles frame a range clearly. Gap and step constrain values with little change to the motion. |
| 117 | [发送纸飞机](../../packages/web/content/effects/paper-plane-send/spec.ts) | C | 69 | 4 | 3 | 3 | 4 | 3 | 4 | 2 | 聊天消息发送 | 纸飞机蓄力后飞出，归位显示已发送。真实消息还需等待服务端回执并处理失败。<br>The plane pulls back and returns with a sent label. Real messages need a server response and error handling. |
| 124 | [共享元素切换](../../packages/web/content/effects/shared-element-transition/spec.ts) | C | 69 | 5 | 3 | 2 | 4 | 3 | 3 | 2 | 商品列表进入详情 | 选中的缩略图从列表原位展开为封面，关闭时同一节点返回原行。跨页面使用仍需处理路由切换。<br>The selected thumbnail expands into a cover and the same element returns to its row. Cross-page use still requires router integration. |
| 126 | [文字路径环绕](../../packages/web/content/effects/text-on-path/spec.ts) | C | 69 | 3 | 4 | 3 | 4 | 3 | 4 | 2 | 活动徽章装饰 | 半径与周期能适配徽章和封面，旋转短句醒目，日期等关键信息不宜随转。<br>Radius and period fit rotating badge text. Keep dates and other key details still. |
| 130 | [星轨穿梭](../../packages/web/content/effects/starfield-warp/spec.ts) | C | 69 | 3 | 4 | 3 | 4 | 3 | 4 | 2 | 科幻主题开屏 | 数量与周期能改变星轨密度和速度。适合科幻开场，方向和景深固定。<br>Count and period set star density and speed for a sci-fi opening. Depth and direction stay fixed. |
| 136 | [悬浮操作栏](../../packages/web/content/effects/floating-toolbar/spec.ts) | C | 69 | 4 | 4 | 2 | 4 | 3 | 3 | 2 | 图片编辑工具 | 选中附近出现工具，操作距离短。间距偏向布局，接入要处理定位和遮挡。<br>Tools appear near a selection. Spacing mostly affects layout. Account for positioning and overlap. |
| 145 | [滚动景深模糊](../../packages/web/content/effects/scroll-focus/spec.ts) | C | 69 | 3 | 4 | 3 | 4 | 3 | 4 | 2 | 焦点式图片流 | 模糊与行程突出当前图片，适合焦点式画廊，并排比较时邻图细节丢失。<br>Blur and travel focus one gallery image at a time, at the cost of neighboring detail. |
| 035 | [图片放大镜](../../packages/web/content/effects/image-magnifier/spec.ts) | C | 68 | 4 | 3 | 3 | 4 | 3 | 3 | 2 | 图像取色 | 纹理图和镜片共用原始像素，拖到边界也能核对色号。换成照片时要接入原图采样。<br>The lens and texture share source pixels, including the edges. Sample the original pixels when using photos. |
| 114 | [看板跨列拖拽](../../packages/web/content/effects/kanban-drag-drop/spec.ts) | C | 68 | 4 | 3 | 3 | 4 | 3 | 3 | 2 | 看板变更任务状态 | 抬升和落点高亮清楚，单卡无法看出多项插入次序。真实看板还要处理跨列数据。<br>Lift and highlighting preview a drop. One card cannot show insertion order across busy columns. |
| 174 | [相册灯箱](../../packages/web/content/effects/gallery-lightbox/spec.ts) | C | 68 | 4 | 3 | 3 | 4 | 3 | 3 | 2 | 商品图集预览 | 从相册缩略图展开独立灯箱，切图重置缩放，关闭时还焦。适合图集浏览。<br>The lightbox expands from the thumbnail stack. Navigation resets zoom and closing restores focus. |
| 147 | [滚动进度环](../../packages/web/content/effects/reading-progress-ring/spec.ts) | C | 67 | 4 | 4 | 2 | 3 | 3 | 4 | 2 | 小屏文档阅读 | 小屏进度清晰，线宽和行程主要适配容器。圆环和数字承担相同的比例提示。<br>A ring and number show reading progress on small screens. Width and travel mostly fit the container. |
| 160 | [分区保存按钮](../../packages/web/content/effects/split-save/spec.ts) | C | 67 | 4 | 4 | 2 | 3 | 3 | 4 | 2 | 文档保存与另存 | 菜单区分保存与另存，计数浮入的位移可调。主要变化集中在次要反馈。<br>The menu separates save actions. Motion settings focus on the secondary counter. |
| 041 | [验证码输入框](../../packages/web/content/effects/verification-code-input/spec.ts) | C | 66 | 4 | 4 | 2 | 3 | 3 | 3 | 2 | 登录验证码输入 | 焦点移动清晰，填满后抬升的语义容易和验证成功混淆，接入还要区分输入与校验。<br>Focus tracks each digit. A lift on completion can be mistaken for successful verification. |
| 107 | [弹性绳索](../../packages/web/content/effects/spring-rope/spec.ts) | C | 66 | 2 | 4 | 3 | 4 | 4 | 4 | 2 | 弹性原理教学 | 拖动和衰减展示绳索弹性，能调拉伸上限与节奏，适合教学或小游戏。<br>Stretch and settling time demonstrate elasticity in lessons or small games. |
| 158 | [双栏宽度调节](../../packages/web/content/effects/split-resizer/spec.ts) | C | 66 | 4 | 4 | 2 | 3 | 3 | 3 | 2 | 编辑器与预览分栏 | 两侧宽度实时互补，分隔线能改粗细。真实分栏还要设置最小宽度和拖动边界。<br>Panes resize together. Divider weight is adjustable. Set minimum widths and drag bounds in the host. |
| 176 | [协作头像组](../../packages/web/content/effects/avatar-group/spec.ts) | C | 66 | 4 | 3 | 3 | 3 | 3 | 4 | 2 | 协作成员查看 | 重叠宽度能适配成员数量，选中时邻居没有让位，头像密集时难看清。<br>Overlap fits more people into a row. Neighbors stay put, limiting visibility in dense groups. |
| 185 | [画幅构图参考板](../../packages/web/content/effects/composition-grid/spec.ts) | C | 66 | 3 | 4 | 2 | 4 | 4 | 3 | 2 | 相机取景与封面裁剪 | 方框可左右移动，框外变暗，网格始终以裁切框为准。实际导出需要换算原图坐标。<br>Slide the square crop across a dimmed image. The grid follows the frame. Map the crop to source coordinates for export. |
| 033 | [色相圆环](../../packages/web/content/effects/hue-wheel/spec.ts) | C | 65 | 3 | 4 | 2 | 4 | 3 | 4 | 2 | 绘图软件色相选择 | 刻度辅助微调，相邻色按钮方便比较相差 30° 的色彩。饱和度和亮度固定。<br>Ticks support fine adjustments and neighboring swatches compare hues 30° apart. Saturation and lightness stay fixed. |
| 056 | [文件上传进度](../../packages/web/content/effects/upload-progress/spec.ts) | C | 65 | 4 | 3 | 3 | 3 | 3 | 3 | 3 | 附件上传 | 照片、进度环和容量同步变化，取消后可重新开始。真实上传需接入进度事件和重试。<br>The photo, ring, and byte count track the same progress. Connect real progress events and retries in production. |
| 104 | [图片像素消散](../../packages/web/content/effects/pixel-dissolve/spec.ts) | C | 65 | 3 | 3 | 3 | 4 | 4 | 3 | 2 | 展览海报退场 | 96 个碎片错开消散，结束时完整露出下层插画。反向拼合后整图覆盖接缝。<br>All 96 tiles fade to reveal a second illustration. On return, a full image replaces the grid to hide seams. |
| 154 | [文件拖放区](../../packages/web/content/effects/file-dropzone/spec.ts) | C | 65 | 4 | 3 | 3 | 3 | 3 | 3 | 2 | 工单附件上传 | 上浮能提示投放位置，文件名确认接收。已有条目一起重播会分散注意。<br>Lift marks the drop area and a filename confirms receipt. Replaying existing items distracts. |
| 157 | [文件目录树](../../packages/web/content/effects/folder-tree/spec.ts) | C | 65 | 4 | 3 | 3 | 3 | 3 | 3 | 2 | 项目文件树 | 展开能看出父子关系，移动距离可调。层级较浅，选中文件主要靠换色。<br>Travel clarifies parent and child rows. The tree is shallow and selection relies on color. |
| 161 | [周期柱状图](../../packages/web/content/effects/period-bars/spec.ts) | C | 65 | 4 | 3 | 3 | 3 | 3 | 3 | 2 | 分析看板周期切换 | 日、周、月分别配有时段标签。六根柱按同一上限比较，默认突出峰值，也可点按保留高亮。<br>Six labeled bars use a common scale. The peak stands out by default. Select a bar to pin its highlight. |
| 162 | [多状态命令面板](../../packages/web/content/effects/command-palette/spec.ts) | C | 65 | 4 | 3 | 3 | 3 | 3 | 3 | 2 | 开发工具命令搜索 | 高亮能定位命令，输入时整组重播会打断查找。需把进场和结果更新分开。<br>Highlighting locates a command. Replaying the whole panel on input interrupts search. |
| 044 | [多行字数反馈](../../packages/web/content/effects/character-counter/spec.ts) | C | 64 | 4 | 4 | 2 | 2 | 3 | 4 | 2 | 评论输入限额 | 进度和字数都能提示余量，上限偏向业务规则，动画只留了时长可调。<br>Counts and progress show the remaining space. The limit is a business rule, leaving timing as the motion control. |
| 122 | [卡片悬浮跟随](../../packages/web/content/effects/floating-drag-card/spec.ts) | C | 64 | 3 | 3 | 3 | 4 | 3 | 4 | 2 | 白板便签拖动 | 抬起时倾斜跟手，松开总回中心。适合演示抓取，缺少放置到新位置的反馈。<br>Tilt signals pickup, but the card always recenters. A real board needs a landing state. |
| 167 | [四维雷达图](../../packages/web/content/effects/radar-profile/spec.ts) | C | 64 | 3 | 4 | 2 | 4 | 3 | 3 | 2 | 多方案指标对照 | 轮廓、顶点和读数条同步移动，虚线保留上一组轮廓。改用其他维度时需调整坐标和刻度。<br>Vertices and bars move together. A dashed outline shows the previous profile. Other dimensions need matching axes and scales. |
| 189 | [长按连赞](../../packages/web/content/effects/hold-to-like/spec.ts) | C | 64 | 3 | 3 | 3 | 4 | 3 | 4 | 2 | 直播长按互动 | 按住时主爱心快速回弹，小爱心独立飘散。松手停止计数，已出现的爱心继续飞完。<br>Each pulse launches a separate heart. Release stops the count and lets the last hearts finish. |
| 084 | [拖动分割标题](../../packages/web/content/effects/clip-reveal-headline/spec.ts) | C | 63 | 3 | 4 | 2 | 4 | 2 | 4 | 3 | 字体方案对比 | 同一标题能直接对比两种样式，分割线和手柄偏向尺寸调整，操作与 046 接近。<br>Compare two title treatments. Most settings resize the divider and handle, much like 046. |
| 034 | [三色混合器](../../packages/web/content/effects/rgb-mixer/spec.ts) | C | 62 | 3 | 4 | 2 | 3 | 3 | 4 | 2 | 品牌色编辑 | 中央色块与色号立即更新，左右色阶预览偏亮和偏暗的版本。键盘步长方便精调。<br>The center color and hex code update immediately. Tints and shades flank the sample, with keyboard steps for fine adjustments. |
| 112 | [滚动路径绘制](../../packages/web/content/effects/scroll-path-drawing/spec.ts) | C | 62 | 4 | 3 | 2 | 3 | 3 | 4 | 2 | 路线图滚动讲解 | 描线能带出路线，线宽主要影响外观。缺少沿途节点，难表达具体里程碑。<br>A line traces a route. Stroke width is mostly visual, and the path lacks identifiable stops. |
| 182 | [文内高亮检索](../../packages/web/content/effects/highlight-search/spec.ts) | C | 62 | 4 | 3 | 2 | 3 | 3 | 4 | 2 | 文档关键词查找 | 高亮能定位关键词，当前匹配与其他结果区分不足。上浮距离难改善这一点。<br>Highlights locate keywords. Travel alone cannot distinguish the current match from the rest. |
| 127 | [文字重力掉落](../../packages/web/content/effects/falling-letters/spec.ts) | C | 61 | 3 | 3 | 3 | 3 | 3 | 4 | 2 | 活动标题入场 | 距离和时长改变标题下落力度。每个字弹跳相似，长句缺少停顿。<br>Drop height and time shape an entrance. Uniform bouncing gives longer headlines little phrasing. |
| 128 | [鼠标文字排斥](../../packages/web/content/effects/text-repulsion/spec.ts) | C | 61 | 2 | 3 | 3 | 4 | 4 | 4 | 2 | 互动海报 | 文字避开指针很适合互动海报，但靠近要读的字时字也会移走。<br>Letters dodge the pointer for a playful poster. They also move away when someone tries to read them. |
| 151 | [折叠面包屑](../../packages/web/content/effects/folding-breadcrumb/spec.ts) | C | 61 | 4 | 3 | 2 | 3 | 3 | 3 | 2 | 文件管理路径导航 | 层级可展开，但选择后路径直接截断。缺少返回上一级的移动线索。<br>The path expands, then cuts off on selection. A return cue would clarify the new level. |
| 152 | [日期区间选择](../../packages/web/content/effects/date-range-picker/spec.ts) | C | 61 | 4 | 3 | 2 | 3 | 3 | 3 | 2 | 酒店入住日期选择 | 两周日期可跨月反向选择。色带逐行连接，预览时可撤回。实际日历还需接入月份、禁用日和业务日期规则。<br>The two-week preview handles reverse selection across months. A full calendar needs month navigation and availability rules. |
| 156 | [表格排序换位](../../packages/web/content/effects/sortable-table/spec.ts) | C | 61 | 4 | 3 | 2 | 3 | 3 | 3 | 2 | 库存与销量排序 | 行位移能追踪排名，交叉时文字重叠。圆角和时长无法单独解决遮挡。<br>Rows track ranking changes, but labels overlap in transit. Radius and timing cannot fix that alone. |
| 163 | [色温亮度盘](../../packages/web/content/effects/light-pad/spec.ts) | C | 61 | 3 | 3 | 2 | 4 | 4 | 3 | 2 | 照明与图片调色 | 拖动时十字线和灯泡直接跟手，键盘调节和复位保留过渡。标记直径主要影响辨识度。<br>The guides and bulb track the pointer directly. Keyboard changes and resets ease into place. Marker size mainly affects visibility. |
| 170 | [日程时间线](../../packages/web/content/effects/event-timeline/spec.ts) | C | 61 | 4 | 3 | 2 | 3 | 3 | 3 | 2 | 物流进度追踪 | 配送车与路线进度同步，返回时掉头，接近节点再切换状态。示例采用三个固定站点。<br>The van tracks progress, turns on reversal, and changes status near the stop. The preview uses three fixed stops. |
| 177 | [嵌套回复树](../../packages/web/content/effects/reply-thread/spec.ts) | C | 61 | 4 | 3 | 2 | 3 | 3 | 3 | 2 | 文档批注回复 | 展开能说明回复归属，新增内容直接插入。移动设置没有覆盖整条回复路径。<br>Expansion clarifies reply ownership. New replies appear directly without a full transition. |
| 181 | [分段存储配额](../../packages/web/content/effects/storage-quota/spec.ts) | C | 61 | 3 | 3 | 3 | 3 | 3 | 4 | 2 | 云盘容量分析 | 选中类别可按 5GB 增减用量，分段连续重排，剩余量自动更新。接入云盘时需替换示例数据。<br>Change usage in 5GB steps. Segments resize together and free space updates automatically. Connect real storage data for production. |
| 184 | [场景联动开关](../../packages/web/content/effects/scene-presets/spec.ts) | C | 61 | 3 | 3 | 3 | 3 | 3 | 4 | 2 | 智能家居场景切换 | 早晚预设联动天色、灯光和风扇，单独切换设备会显示自定义。真实设备状态需同步。<br>Morning and night change the sky, light, and fan. Manual changes select a custom scene. Sync real device state separately. |
| 108 | [物理碰撞气泡](../../packages/web/content/effects/bubble-collisions/spec.ts) | C | 60 | 2 | 3 | 3 | 4 | 4 | 3 | 2 | 儿童探索页 | 气泡大小影响挤开邻球的效果，固定复位削弱了连续碰撞感，适合短互动。<br>Bubble radius changes collisions. A fixed reset interrupts motion in longer play. |
| 153 | [时分微调器](../../packages/web/content/effects/time-adjuster/spec.ts) | C | 60 | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 预约时间微调 | 时分两列独立滚动，增减方向相反。拖动可预览，取消时恢复原值。分钟跨过 55 不带动小时。<br>Hours and minutes roll independently in either direction. Cancel to restore the value. Minutes wrap without carrying. |
| 166 | [批注跟进](../../packages/web/content/effects/comment-feed/spec.ts) | C | 60 | 4 | 3 | 2 | 3 | 2 | 4 | 2 | 审稿发送批注 | 新批注浮入能确认发送，动作和普通列表接近。缺少批注与原文的关联。<br>A new comment enters like a list item. Its connection to the source text is unclear. |

### D 级优先复评

本轮没有 D 级动效。

<!-- /review:rows -->

## 历史评分

以下 11 个旧入口保留 V1 的 D 级评分与处置记录，不参与 V2 统计。现行动效在 V1 的分数、评语和合并前后的差异见[V1 评分存档](effect-product-review-v1.md)。[查看目录变动](catalog-changes.md)

| 原编号 | 原名称 | 原分 | 处理 | 原评语 |
| ---: | --- | ---: | --- | --- |
| 101 | 扇形扑克牌 | 45 | 并入 032 纸扇色卡 | 扇开能露出牌角，但没有选牌和整理，通用场景已由 032 覆盖。 |
| 103 | 鼠标图片拖尾 | 49 | 并入 077 指针拖尾 | 鼠标带出照片有辨识度，图片堆叠妨碍定向浏览，触屏也难复现。 |
| 109 | 弹性果冻方块 | 37 | 退出展示 | 按下变形有趣，缺少可读的操作结果，可抽出挤压反馈。 |
| 118 | 液体填充按钮 | 47 | 暂缓 | 上升能表示填充，当前只有空和满且波形固定，无法读出中间进度。 |
| 125 | 文字液态变形 | 47 | 暂缓 | 模糊交叉淡化难看出字形变化，普通换词可直接用 087。 |
| 129 | 文字波浪 | 48 | 并入 003 文字逐字浮现 | 波浪营造轻松感，循环起伏会干扰较长内容的阅读。 |
| 187 | 伸展新建键 | 48 | 退出展示 | 展开后再点一次才新增，多一步操作却没有提供输入或选择机会。 |
| 191 | 扭蛋出球 | 44 | 退出展示 | 转柄能制造期待，球仓和出口缺少联动，日常领取奖励会多一步等待。 |
| 193 | 翻转沙漏 | 44 | 退出展示 | 翻转适合回合开始，缺少可读沙流，难以判断剩余时间。 |
| 195 | 碎纸机删除 | 31 | 退出展示 | 常规删除更需要确认和撤销，碎纸暗示不可恢复，本地还看不到纸条落下。 |
| 196 | 气球连击 | 33 | 退出展示 | 对签到或领奖增加两次点击，缺少节奏判定，彩带停成一圈，活动外难复用。 |
