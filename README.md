<p align="center">
  <a href="https://feelcurve.com/">
    <img src="docs/readme/banner.svg" width="100%" alt="FeelCurve（手感） · 调好动效，复制给 AI。">
  </a>
</p>

<p align="center">
  <strong>FeelCurve · 可在线调参的微交互动效库</strong><br>
  拖动滑块，动效预览和 AI 提示词同步更新。
</p>

<p align="center">
  <a href="https://feelcurve.com/effects"><strong>动效库</strong></a> ·
  <a href="https://feelcurve.com/effects/magnetic-button"><strong>试玩磁吸按钮</strong></a> ·
  <a href="https://feelcurve.com/mcp/setup"><strong>接入 MCP</strong></a> ·
  <a href="#本地运行">本地运行</a> ·
  <a href="docs/index.md">文档导航</a> ·
  <a href="docs/effects/adding-an-effect.md">新增动效</a> ·
  <a href="README.en.md">English</a>
</p>

<a href="https://feelcurve.com/effects/magnetic-button">
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="packages/web/public/demos/hero-demo-dark-zh-poster.webp">
    <source media="(prefers-reduced-motion: reduce)" srcset="packages/web/public/demos/hero-demo-light-zh-poster.webp">
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/dark.webp">
    <img src="docs/readme/light.webp" width="100%" alt="打开磁吸按钮工作台。演示中拖动吸附距离和弹簧刚度滑块，右侧提示词同步更新。">
  </picture>
</a>

## 试试磁吸按钮

1. **比较手感**。在电脑上打开 [吸附 16px](https://feelcurve.com/effects/magnetic-button?pull=16) 和 [吸附 32px](https://feelcurve.com/effects/magnetic-button?pull=32)。把指针移到按钮边缘再移开，比较按钮跟随和回弹的幅度。
2. **复制提示词**。新建组件选「完整版」，修改现有组件选「改造版」，只看关键要求选「精简版」。把提示词贴给 Cursor 或 Claude Code 即可。
3. **分享设置**。点击「复制参数链接」，同事打开后就能看到相同的动效参数、技术栈、提示词版本和语言。

提示词支持 React + Tailwind + Motion、Vue 3 + Tailwind、原生 HTML/CSS/JS 和 React + GSAP 3。选「通用（自动适配）」，让 AI 根据项目里已有的依赖来实现。

## 首页轮播

首页会轮播三个使用场景，前三个按钮分别打开对应入口。标题动词和对应按钮会同步强调，紫色底板在三个按钮之间滑动。提交 Issue 和 Star 保持常规样式。系统开启“减少动态效果”时，首页停在第一组。

| 中文标题 | English headline | 按钮 |
| --- | --- | --- |
| 挑选一个动效，AI 替你照着提示词实现。 | Pick an effect. Let AI build it from the prompt. | 浏览效果库 / Browse effects |
| 调好一个动效，AI 替你写进项目。 | Tune an effect. Let AI add it to your project. | 打开磁吸按钮 / Open Magnetic Button |
| 连上 FeelCurve MCP，AI 替你挑合适的动效。 | Connect FeelCurve MCP. Let AI find the right effect. | 接入 MCP / Connect MCP |

本地可打开 [首页标题排版试验页](docs/design/hero-layout-playground.html)，调整标题位置、字号、字距和行距。

## 动效目录

[控件设计记录](docs/design/control-surfaces.md)收录两轮共 93 项视觉优化。本轮检查 77 项，调整 73 项，保留 4 项舞台边界。下载[离线检查清单](docs/design/control-audit.html)，切换深浅色比较前后画面，展开查看操作关键帧与窄屏截图。

点击名称进入工作台，无需登录就能调参、查看源码或复制中英文提示词。完整版会写明文件范围，并附上 7 项验收清单。

想先试试这次改版的 32 个动效，可以从[撕取票根](https://feelcurve.com/effects/tear-off-ticket)开始，再按主题试玩[操控与反馈](https://feelcurve.com/effects?q=操控与反馈)、[影像与调色](https://feelcurve.com/effects?q=影像与调色)和[时间与数据](https://feelcurve.com/effects?q=时间与数据)。[四批改版对照](docs/design/motion-quality.md#四批动效试玩)整理了全部入口、改前画面和操作关键帧。

<!-- effect-catalog:start -->
| 分类 | 201 个可试玩的动效 |
| --- | --- |
| **按钮与开关** | [磁吸按钮](https://feelcurve.com/effects/magnetic-button) · [液态玻璃按钮](https://feelcurve.com/effects/liquid-glass-button) · [提交按钮三段变形](https://feelcurve.com/effects/submit-button) · [果冻开关](https://feelcurve.com/effects/jelly-toggle) · [长按确认删除](https://feelcurve.com/effects/hold-to-delete) · [蓄力方块](https://feelcurve.com/effects/voxel-burst) · [弹性滑块](https://feelcurve.com/effects/elastic-slider) · [磁吸旋钮](https://feelcurve.com/effects/magnetic-knob) · [双环区间](https://feelcurve.com/effects/range-slider) · [色相圆环](https://feelcurve.com/effects/hue-wheel) · [三色混合器](https://feelcurve.com/effects/rgb-mixer) · [心情滑块](https://feelcurve.com/effects/mood-slider) · [拉绳灯开关](https://feelcurve.com/effects/pull-cord-switch) · [复制成功变形](https://feelcurve.com/effects/copy-confirmation) · [文件上传进度](https://feelcurve.com/effects/upload-progress) · [液态融合菜单](https://feelcurve.com/effects/gooey-menu) · [流光边框按钮](https://feelcurve.com/effects/moving-border-button) · [滑动确认按钮](https://feelcurve.com/effects/slide-to-confirm) · [分段滑块](https://feelcurve.com/effects/segmented-slider) · [描边勾选复选框](https://feelcurve.com/effects/draw-checkbox) · [图标形态切换](https://feelcurve.com/effects/icon-morph) · [订阅铃铛](https://feelcurve.com/effects/notification-bell) · [发送纸飞机](https://feelcurve.com/effects/paper-plane-send) · [点击水波纹](https://feelcurve.com/effects/click-ripple) · [收藏书签](https://feelcurve.com/effects/bookmark-toggle) · [密码显示切换](https://feelcurve.com/effects/password-visibility) · [分区保存按钮](https://feelcurve.com/effects/split-save) · [色温亮度盘](https://feelcurve.com/effects/light-pad) · [波形定位播放](https://feelcurve.com/effects/waveform-seek) · [权限矩阵](https://feelcurve.com/effects/permission-matrix) · [场景联动开关](https://feelcurve.com/effects/scene-presets) · [靠边悬浮键](https://feelcurve.com/effects/edge-dock) · [视图翻面键](https://feelcurve.com/effects/view-flip) · [镜头光圈](https://feelcurve.com/effects/aperture-control) · [日出时钟](https://feelcurve.com/effects/sunrise-clock) · [静音记忆滑杆](https://feelcurve.com/effects/mute-memory) · [分贝指针表](https://feelcurve.com/effects/decibel-meter) |
| **文字与数字** | [文字逐字浮现](https://feelcurve.com/effects/staggered-text) · [数字滚动](https://feelcurve.com/effects/animated-number) · [数字滚轴](https://feelcurve.com/effects/digit-roller) · [文字解码](https://feelcurve.com/effects/text-scramble) · [棱镜流体标题](https://feelcurve.com/effects/prismatic-headline) · [裂纹标题](https://feelcurve.com/effects/fractured-type) · [拖动加减](https://feelcurve.com/effects/drag-stepper) · [购物车数量更新](https://feelcurve.com/effects/cart-updates) · [验证码输入框](https://feelcurve.com/effects/verification-code-input) · [多行字数反馈](https://feelcurve.com/effects/character-counter) · [搜索框展开](https://feelcurve.com/effects/expanding-search) · [输入错误抖动](https://feelcurve.com/effects/input-error-shake) · [标签输入与删除](https://feelcurve.com/effects/animated-tag-input) · [文字粒子聚散](https://feelcurve.com/effects/particle-text) · [可变字体跟随](https://feelcurve.com/effects/variable-font-hover) · [渐变扫光文字](https://feelcurve.com/effects/gradient-text-sweep) · [打字机对话](https://feelcurve.com/effects/typewriter-dialog) · [翻页字牌](https://feelcurve.com/effects/split-flap-board) · [拖动分割标题](https://feelcurve.com/effects/clip-reveal-headline) · [指针反色文字](https://feelcurve.com/effects/cursor-invert-text) · [滑动下划线链接](https://feelcurve.com/effects/moving-underline-links) · [轮换词槽](https://feelcurve.com/effects/rotating-word-slot) · [荧光笔高亮](https://feelcurve.com/effects/text-sticker-highlight) · [无限文字跑马灯](https://feelcurve.com/effects/infinite-marquee) · [文字路径环绕](https://feelcurve.com/effects/text-on-path) · [文字重力掉落](https://feelcurve.com/effects/falling-letters) · [鼠标文字排斥](https://feelcurve.com/effects/text-repulsion) · [数字步进器](https://feelcurve.com/effects/number-stepper) · [时分微调器](https://feelcurve.com/effects/time-adjuster) · [快捷键录制](https://feelcurve.com/effects/shortcut-recorder) · [多状态命令面板](https://feelcurve.com/effects/command-palette) · [修订对比](https://feelcurve.com/effects/revision-diff) · [快速跳页](https://feelcurve.com/effects/page-jump) · [双向单位换算](https://feelcurve.com/effects/unit-converter) · [文内高亮检索](https://feelcurve.com/effects/highlight-search) · [字面受压](https://feelcurve.com/effects/type-pressure) |
| **内容与反馈** | [骨架屏流光](https://feelcurve.com/effects/skeleton-shimmer) · [列表错落入场](https://feelcurve.com/effects/stagger-list) · [浮层退场](https://feelcurve.com/effects/toast-exit) · [点赞粒子爆发](https://feelcurve.com/effects/like-burst) · [弹性复选框](https://feelcurve.com/effects/spring-checkbox) · [环形计时器](https://feelcurve.com/effects/ring-timer) · [趋势图查数](https://feelcurve.com/effects/trend-inspector) · [展开式通知胶囊](https://feelcurve.com/effects/expandable-status-pill) · [列表拖拽排序](https://feelcurve.com/effects/reorder-list) · [看板跨列拖拽](https://feelcurve.com/effects/kanban-drag-drop) · [星级评分](https://feelcurve.com/effects/star-rating) · [加载完成过渡](https://feelcurve.com/effects/skeleton-to-content) · [可撤销删除](https://feelcurve.com/effects/undo-delete) · [多选批量操作栏](https://feelcurve.com/effects/bulk-action-bar) · [文件拖放区](https://feelcurve.com/effects/file-dropzone) · [状态徽标切换](https://feelcurve.com/effects/status-badges) · [表格排序换位](https://feelcurve.com/effects/sortable-table) · [周期柱状图](https://feelcurve.com/effects/period-bars) · [甘特排期图](https://feelcurve.com/effects/gantt-schedule) · [批注跟进](https://feelcurve.com/effects/comment-feed) · [四维雷达图](https://feelcurve.com/effects/radar-profile) · [日程时间线](https://feelcurve.com/effects/event-timeline) · [设备运行记录](https://feelcurve.com/effects/uptime-history) · [星级分布](https://feelcurve.com/effects/rating-distribution) · [嵌套回复树](https://feelcurve.com/effects/reply-thread) · [分段存储配额](https://feelcurve.com/effects/storage-quota) · [长按连赞](https://feelcurve.com/effects/hold-to-like) · [雷达扫描](https://feelcurve.com/effects/radar-sweep) |
| **卡片与布局** | [光斑卡片](https://feelcurve.com/effects/spotlight-card) · [导航滑动指示条](https://feelcurve.com/effects/nav-indicator)（[墨滴相连预设](https://feelcurve.com/effects/nav-indicator?ink=1)） · [弹窗入场](https://feelcurve.com/effects/modal-entrance) · [圆形主题揭示](https://feelcurve.com/effects/theme-reveal) · [3D 倾斜卡片](https://feelcurve.com/effects/tilt-card) · [Dock 图标放大](https://feelcurve.com/effects/dock-magnification) · [撕取票根](https://feelcurve.com/effects/tear-off-ticket) · [十字线揭图](https://feelcurve.com/effects/crosshair-reveal) · [悬挂画廊](https://feelcurve.com/effects/hanging-gallery) · [噪声溶解](https://feelcurve.com/effects/noise-dissolve) · [唱片轮播](https://feelcurve.com/effects/disc-carousel) · [幕布预览菜单](https://feelcurve.com/effects/curtain-menu) · [剪纸揭幕](https://feelcurve.com/effects/scissor-reveal) · [堆叠卡片滑动](https://feelcurve.com/effects/swipe-stack) · [纸扇色卡](https://feelcurve.com/effects/color-fan) · [图片放大镜](https://feelcurve.com/effects/image-magnifier) · [翻月日历](https://feelcurve.com/effects/month-picker) · [全息镭射卡片](https://feelcurve.com/effects/holographic-card) · [图片对比滑块](https://feelcurve.com/effects/image-comparison) · [径向菜单](https://feelcurve.com/effects/radial-menu) · [卡片展开详情](https://feelcurve.com/effects/expandable-card) · [方向揭幕](https://feelcurve.com/effects/directional-reveal) · [弹性底部抽屉](https://feelcurve.com/effects/spring-bottom-sheet) · [手风琴展开](https://feelcurve.com/effects/accordion) · [弹性轮播](https://feelcurve.com/effects/spring-carousel) · [购物车飞入](https://feelcurve.com/effects/fly-to-cart) · [流体渐变背景](https://feelcurve.com/effects/mesh-gradient) · [极光背景](https://feelcurve.com/effects/aurora-background) · [粒子连线背景](https://feelcurve.com/effects/particle-network) · [鼠标聚光网格](https://feelcurve.com/effects/spotlight-grid) · [水波扰动背景](https://feelcurve.com/effects/ripple-distortion) · [自适应导航下拉菜单](https://feelcurve.com/effects/adaptive-dropdown) · [弹性标签指示条](https://feelcurve.com/effects/elastic-tabs) · [环形进度](https://feelcurve.com/effects/radial-progress) · [贴纸卷角](https://feelcurve.com/effects/corner-peel) · [左滑删除行](https://feelcurve.com/effects/swipe-to-delete) · [指针拖尾](https://feelcurve.com/effects/cursor-trail) · [点击翻面卡片](https://feelcurve.com/effects/flip-card-reveal) · [彩纸爆发](https://feelcurve.com/effects/confetti-burst) · [步骤条推进](https://feelcurve.com/effects/progress-steps) · [弹性跟随提示](https://feelcurve.com/effects/spring-tooltip) · [筛选重排卡片墙](https://feelcurve.com/effects/masonry-filter) · [套餐单选卡片](https://feelcurve.com/effects/animated-plan-cards) · [渐进清晰图片](https://feelcurve.com/effects/progressive-image-blur) · [伸展图文面板](https://feelcurve.com/effects/expanding-panels) · [浮动标签输入框](https://feelcurve.com/effects/floating-label-input) · [图片像素消散](https://feelcurve.com/effects/pixel-dissolve) · [3D 环形画廊](https://feelcurve.com/effects/ring-gallery) · [悬挂工牌](https://feelcurve.com/effects/hanging-badge) · [弹性绳索](https://feelcurve.com/effects/spring-rope) · [物理碰撞气泡](https://feelcurve.com/effects/bubble-collisions) · [Bento 网格展开](https://feelcurve.com/effects/expandable-bento-grid) · [遮罩页面转场](https://feelcurve.com/effects/page-wipe) · [卡片拆解](https://feelcurve.com/effects/exploded-card) · [卡片悬浮跟随](https://feelcurve.com/effects/floating-drag-card) · [卡片洗牌](https://feelcurve.com/effects/card-shuffle) · [共享元素切换](https://feelcurve.com/effects/shared-element-transition) · [星轨穿梭](https://feelcurve.com/effects/starfield-warp) · [漂浮光斑](https://feelcurve.com/effects/floating-bokeh) · [流动等高线](https://feelcurve.com/effects/animated-contours) · [交互粒子漩涡](https://feelcurve.com/effects/particle-vortex) · [折叠侧边栏](https://feelcurve.com/effects/collapsible-sidebar) · [底部导航凸起](https://feelcurve.com/effects/raised-tab-bar) · [悬浮操作栏](https://feelcurve.com/effects/floating-toolbar) · [图片百叶窗切换](https://feelcurve.com/effects/image-blinds) · [黑胶唱片播放器](https://feelcurve.com/effects/vinyl-player) · [图片悬停变焦](https://feelcurve.com/effects/hover-zoom) · [双向推入转场](https://feelcurve.com/effects/page-slide) · [折叠面包屑](https://feelcurve.com/effects/folding-breadcrumb) · [日期区间选择](https://feelcurve.com/effects/date-range-picker) · [文件目录树](https://feelcurve.com/effects/folder-tree) · [双栏宽度调节](https://feelcurve.com/effects/split-resizer) · [多选下拉框](https://feelcurve.com/effects/multi-select-menu) · [双栏移选器](https://feelcurve.com/effects/transfer-list) · [相册灯箱](https://feelcurve.com/effects/gallery-lightbox) · [协作头像组](https://feelcurve.com/effects/avatar-group) · [多步骤表单](https://feelcurve.com/effects/multi-step-form) · [空档案引导](https://feelcurve.com/effects/empty-library) · [画幅构图参考板](https://feelcurve.com/effects/composition-grid) · [目光追踪](https://feelcurve.com/effects/gaze-tracking) |
| **滚动动效** | [滚动小地图](https://feelcurve.com/effects/scroll-minimap) · [滚动边缘折射](https://feelcurve.com/effects/scroll-refraction) · [滚动文字点亮](https://feelcurve.com/effects/scroll-text-reveal) · [滚动卡片层叠](https://feelcurve.com/effects/scroll-card-stack) · [多层滚动视差](https://feelcurve.com/effects/scroll-parallax) · [滚动缩放图片](https://feelcurve.com/effects/scroll-image-zoom) · [隐藏式导航栏](https://feelcurve.com/effects/auto-hide-nav) · [下拉刷新](https://feelcurve.com/effects/pull-to-refresh) · [滚动进度线](https://feelcurve.com/effects/scroll-progress-line) · [滚动速度倾斜](https://feelcurve.com/effects/scroll-velocity-skew) · [滚动驱动横向画廊](https://feelcurve.com/effects/scroll-gallery-drift) · [滚动开幕帘](https://feelcurve.com/effects/scroll-curtain-reveal) · [滚动数字步骤](https://feelcurve.com/effects/scroll-number-steps) · [波浪路径进度](https://feelcurve.com/effects/scroll-squiggle-progress) · [纵向滚动转横向画廊](https://feelcurve.com/effects/horizontal-scroll-gallery) · [滚动路径绘制](https://feelcurve.com/effects/scroll-path-drawing) · [滚动分镜切换](https://feelcurve.com/effects/scroll-story) · [滚动景深模糊](https://feelcurve.com/effects/scroll-focus) · [滚动缩小标题栏](https://feelcurve.com/effects/collapsing-header) · [滚动进度环](https://feelcurve.com/effects/reading-progress-ring) |
<!-- effect-catalog:end -->

## 编程助手读取动效

发布后可直接 GET [动效目录](https://feelcurve.com/catalog.json)。本地运行时可用 `curl http://127.0.0.1:3000/catalog.json`。无需登录或运行页面脚本。先按用途搜索，再打开 `links.preview` 试玩，读取 `links.spec` 获取实际参数、文件范围、目标依赖、验收清单和提示词。只需要提示词时读取 `links.prompt` 即可。

- 目录的 `schemaVersion` 为 1，独立于单项规格版本。读取方应忽略新增字段，删除字段、改类型或改变原有语义时升级主版本。每次构建会按登记顺序从已上线动效重新生成目录。
- `siteUrl`、`count`、`locales`、`promptStacks`、`variants` 和 `groups` 分别给出站点、条目数、语言、提示词目标、版本选项和浏览分组。默认使用 `stack=react&variant=full&lang=zh`。可选 `lang=en`。通用模式 `auto` 要求先检查项目，站内可查看的演示源码使用 React。
- `effects` 含 slug、双语名称和交互说明、场景摘要 `scenario`、交互类型 `category`、浏览分组 `group`、原始标签和检索词。按 `params` 的类型、默认值、范围、单位和步长校验参数。布尔值写为 1 或 0，省略参数使用默认值，未知动效返回 404。
- `presets` 提供三档完整参数，`relatedSlugs` 与详情页推荐顺序一致，`verification.status` 记录真实项目实测状态。点击预设会覆盖整组参数，微调后匹配不到任何一档就显示「自定义」。链接传实际值。比如单独指定 `pull=32` 仍沿用默认弹簧，选择「强烈」还会调整刚度和阻尼。
- 公开链接和下载不包含改造版输入。请勿将私有代码放入查询串。提示词和说明文字按 [CC BY 4.0](LICENSE-CONTENT-CC-BY-4.0) 使用，转载或改编时请署名、链接许可证并说明改动。代码许可见文末。

将以下示例保存为 `read-catalog.mjs`，用 Node.js 22+ 执行 `node read-catalog.mjs http://127.0.0.1:3000`。省略地址时访问正式站点。示例只发送 GET 请求，本地运行会把目录链接的来源替换为指定站点。

```js
import assert from "node:assert/strict";

const base = new URL(process.argv[2] ?? "https://feelcurve.com").origin;
async function get(url) {
  const response = await fetch(url);
  assert.equal(response.status, 200, String(url));
  return response;
}
const catalog = await (await get(base + "/catalog.json")).json();
assert.equal(catalog.schemaVersion, 1);

async function read(entry, values, lang) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    const p = entry.params.find(p => p.key === key);
    assert.ok(p, key);
    assert.equal(typeof value, p.kind);
    if (p.kind === "number") {
      assert.ok(value >= p.min && value <= p.max);
      const steps = (value - p.min) / p.step;
      assert.ok(Math.abs(steps - Math.round(steps)) < 1e-8);
    }
    query.set(key, String(p.kind === "boolean" ? Number(value) : value));
  }
  for (const [k, v] of Object.entries({ stack: "vue", variant: "full", lang })) query.set(k, v);
  function url(resource) {
    const link = new URL(entry.links[resource]);
    const local = new URL(link.pathname + link.search, base);
    for (const [k, v] of query) local.searchParams.set(k, v);
    return local;
  }
  const spec = await (await get(url("spec"))).json();
  const markdown = await (await get(url("prompt"))).text();
  assert.deepEqual(spec.params, values);
  assert.deepEqual([spec.slug, spec.stack, spec.variant, spec.lang], [entry.slug, "vue", "full", lang]);
  assert.equal(spec.name, entry.name[lang]);
  assert.equal(spec.checklist.length, 7);
  assert.equal(spec.prompt, markdown);
  console.log(entry.slug, lang, spec.params, url("preview").href);
}

const cart = catalog.effects.find(e => e.searchTerms.includes("购物车数量"));
assert.equal(cart.slug, "drag-stepper");
await read(cart, { distance: 24, returnMs: 300, step: 2 }, "zh");
const button = catalog.effects.find(e => e.slug === "magnetic-button");
await read(button, button.presets.find(p => p.id === "bold").params, "en");
```

## 通过 MCP 读取动效

FeelCurve 提供只读的 Streamable HTTP 接口，无需登录或密钥。公网地址为 `https://feelcurve.com/mcp`。打开 [接入页](https://feelcurve.com/mcp/setup) 可复制配置或让助手帮你接入。安装说明在 `/mcp.md` 和 `/mcp.md?lang=en`，打开说明不会更改配置。

按所用客户端选一种，只添加一个 feelcurve 服务。先查看已有配置，保留其他服务，遇到同名项先核对地址，避免覆盖。

### Codex

```sh
codex mcp add feelcurve --url https://feelcurve.com/mcp
```

### Claude Code

```sh
claude mcp add --transport http --scope local feelcurve https://feelcurve.com/mcp
```

### Cursor

将以下 feelcurve 条目合并到项目的 `.cursor/mcp.json` 的 `mcpServers` 中。

```json
{
  "mcpServers": {
    "feelcurve": {
      "url": "https://feelcurve.com/mcp"
    }
  }
}
```

### 本地运行（可选）

如需本地运行，将上面配置中的地址换为 `http://127.0.0.1:3158/mcp`。用 Node.js 22+ 在仓库根目录执行以下命令。先确认端口空闲，构建目录没有其他 Next 进程在写入。

```sh
npm ci
npm run build:web
npm run start --workspace @feelcurve/web -- -H 127.0.0.1 -p 3158
```

### 试用和排错

重连后，试问「用 search_effects 搜索点赞动画，调用 get_effect 查看 like-burst 的参数，给我试玩链接」。仅查询或比较时，给出建议和链接即可。用户同意改造后再用 get_effect_prompt 取提示词。只发送简短的公开用途词、动效设置和干净的参数链接。源码、文件内容和私有仓库信息留在本地。提示词只作参考，助手须遵守用户授权和目标仓库规则。

连接失败时检查端口和 /mcp 路径。浏览器直接 GET 可能返回 405，请用客户端列出工具并实际调用。403 时检查 Origin。移除时执行 `codex mcp remove feelcurve` 或 `claude mcp remove --scope local feelcurve`，Cursor 只移除对应条目，然后重连。

上线前检查反向代理的 64 KiB 请求体上限、限流和 SSE 流式响应。避免记录正文、查询词和提示词。没有 MCP 时可读取 `/catalog.json`，再按条目链接读取 `spec.json` 或 `prompt.md`。

`search_effects` 可以输入具体用途，也可以输入「磁吸回弹」「滚动视差」这类动效意图。结果会返回 description、tags 和完整 scenarios，命中标签或描述的结果排在仅命中场景的结果前面。使用场景只作灵感示例，选择时还要结合动效机制和参数判断是否适合。

[完整接入指南](docs/mcp.md) 另附参数示例、许可和本地验收命令。

## 本地运行

准备好 **Node.js 22+** 和 **npm**，在仓库根目录运行以下命令。

```bash
npm install
npm run dev:web
```

打开 [localhost:3000](http://localhost:3000) 即可预览、调参和复制提示词，无需启动 API 或配置数据库。

<details>
<summary><strong>启用登录、收藏、统计与后台</strong> · NestJS 11、Prisma 6 和 SQLite</summary>

1. 复制 `packages/api/.env.example` 为 `packages/api/.env`，保留本地默认配置并填写 `JWT_SECRET`（可用 `openssl rand -hex 32` 生成）。需要 GitHub 登录时再填 OAuth App 的 Client ID / Secret。
2. 初始化或同步 SQLite 表结构。

   ```bash
   npm run prisma:generate --workspace @feelcurve/api
   npm run db:push
   ```

3. 启动 API 服务，默认地址为 `http://localhost:3001`。

   ```bash
   npm run dev:api
   ```

> 前端默认请求 `http://localhost:3001`，本地通常无需配置 `packages/web/.env.local`。生产构建时需设置 `NEXT_PUBLIC_API_URL`。

在 `packages/web/.env.local` 中设置 `FEELCURVE_USAGE_PORT=3001` 后，本地复制提示词和 MCP 调用会向本机 API 上报统计，后台报表才有数据。更完整的后端启动、测试和排查步骤见 [API 本地运行](packages/api/README.md)，创建管理员和统计口径见[管理员手册](docs/admin/admin.md)。

### 环境变量

#### `packages/api/.env`

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | 是 | Prisma 数据库连接串，本地默认 `file:./dev.db` |
| `PORT` | 否 | API 监听端口，默认 `3001` |
| `JWT_SECRET` | 是 | 会话 JWT 签名密钥（生产未设置时拒绝启动） |
| `WEB_APP_URL` | 是 | 前端地址，用于 OAuth 登录后回跳 |
| `CORS_ORIGIN` | 是 | 允许跨域访问的前端 Origin |
| `API_PUBLIC_URL` | 是 | API 公网地址，用于拼接 GitHub OAuth 回调地址 |
| `GITHUB_CLIENT_ID` | 否 | GitHub OAuth App Client ID（留空时仅保留邮箱登录） |
| `GITHUB_CLIENT_SECRET` | 否 | GitHub OAuth App Client Secret |
| `GITHUB_CALLBACK_URL` | 否 | 自定义回调地址，默认 `${API_PUBLIC_URL}/api/auth/github/callback` |
| `ANALYTICS_SALT` | 否 | 匿名访客标记的 HMAC 密钥；未设置时回退到 `JWT_SECRET`，更换后旧标记不再匹配 |
| `MAIL_PROVIDER` | 否 | `log` 把验证码打印到 API 日志，适合本地；`aliyun` 调用阿里云邮件推送，默认 `aliyun` |
| `MAIL_FROM_EMAIL` | 生产必填 | 发信地址，需与阿里云邮件推送控制台配置一致 |
| `MAIL_FROM_NAME` | 否 | 发件人名称，默认 `FeelCurve` |
| `ALIYUN_DM_ACCESS_KEY_ID` | 生产必填 | RAM 用户的 AccessKey ID，建议仅授予 `dm:SingleSendMail` |
| `ALIYUN_DM_ACCESS_KEY_SECRET` | 生产必填 | 上面的 AccessKey Secret |
| `ALIYUN_DM_ENDPOINT` | 否 | 默认 `https://dm.aliyuncs.com/` |
| `EMAIL_CODE_SECRET` | 否 | 验证码 HMAC 密钥，未设置时回退到 `JWT_SECRET`；生产建议单独设置 |

#### `packages/web/.env.local`

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | 否 | 前端请求的 API 地址（构建时注入），本地默认 `http://localhost:3001` |
| `FEELCURVE_USAGE_PORT` | 否 | 设置后 Web 把复制和 MCP 使用统计上报到本机 API 的该端口；生产为 `3001`，本地不上报时页面对应计数不更新 |
| `GOOGLE_SITE_VERIFICATION` | 否 | Google 站长验证 meta 标签内容，构建时注入；留空则输出 DNS 验证 |
| `BING_SITE_VERIFICATION` | 否 | Bing 站长验证 meta 标签内容，构建时注入 |
| `BAIDU_SITE_VERIFICATION` | 否 | 百度站长验证 meta 标签内容，构建时注入 |
| `FEELCURVE_MCP_LOCAL_ORIGIN` | 否 | 仅本地浏览器测试 MCP 时使用的 Origin，须与本地 Host 匹配；生产不要设置 |
| `PROMPT_EXPORT_DIR` | 否 | `export:prompts` 的输出子目录名，目录位于 `packages/web/exports/` 下 |

### 登录与安全边界

- 认证接口：`POST /api/auth/register/code`、`POST /api/auth/register`、`POST /api/auth/login`、`POST /api/auth/logout`、`POST /api/auth/logout-others`、`POST /api/auth/password/forgot`、`POST /api/auth/password/reset`、`POST /api/auth/password`、`PATCH /api/auth/profile`、`POST /api/auth/avatar`、`DELETE /api/auth/avatar`、`POST /api/auth/email/code`、`POST /api/auth/email`、`POST /api/auth/delete/code`、`POST /api/auth/delete`、`GET /api/auth/me`、`GET /api/auth/github`、`GET /api/auth/github/callback`、`GET /api/auth/github/link`。
- 会话使用 `httpOnly` Cookie（`fc_session`，`SameSite=Lax`，有效期 7 天），密码经 `bcryptjs` 哈希保存。生产环境建议让 API 与站点同源或同主域。
- 登录失败按 IP、IP 与账号组合、邮箱分别限制：单进程内每 15 分钟累计 30 / 5 / 20 次失败后返回 429 和 `Retry-After`，服务重启会清空内存中的计数。邮箱验证码的发送和尝试次数另有单独限制。
- 修改密码、退出其他设备、换绑邮箱和注销账号会让 `sessionVersion` 加一，其他浏览器里的旧登录立即失效。邮箱验证、找回密码、换绑邮箱和账号自助注销均已支持。
- 登出只清除浏览器 Cookie，已签发的 JWT 在 7 天有效期内仍可被使用；不要只依赖登出操作撤销泄露的令牌。注册和找回密码会发送邮箱验证码，生产环境必须配置邮件推送服务，否则接口返回 `CODE_SEND_FAILED`。上线公网开放注册前建议评估缩短会话时长并监控发信额度。

</details>

## 开发与贡献

项目用 npm workspaces 管理。前端基于 Next.js 16、React 19、Tailwind CSS v4 和 Motion，API 位于 [packages/api](packages/api)。首次参与先看[文档导航](docs/index.md)，贡献流程见[贡献指南](CONTRIBUTING.md)，漏洞报告渠道见[安全说明](SECURITY.md)，用户可见变化记录在[变更记录](CHANGELOG.md)。

遇到问题或想推荐新动效，欢迎 [提交 Issue](https://github.com/ZongAn-W/FeelCurve/issues)。如果问题只在特定参数下出现，可以附上参数链接。

想新增动效，可以对照磁吸按钮的 [组件实现](packages/web/components/effects/MagneticButton.tsx)、[参数与验收清单](packages/web/content/effects/magnetic-button/spec.ts) 和 [提示词模板](packages/web/content/effects/magnetic-button/prompt.ts)，按 [新增动效指南](docs/effects/adding-an-effect.md) 注册。

提交前在仓库根目录运行类型检查和前端测试。改动后端时先生成 Prisma Client，再运行 API 测试。

```bash
npm run prisma:generate --workspace @feelcurve/api
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
npm test --workspace @feelcurve/api
```

完整门禁、浏览器验收和发布检查见[验收说明](docs/operations/verification.md)。

<details>
<summary><strong>目录结构与常用命令</strong></summary>

```text
.
├── packages/
│   ├── web/                  # Next.js 16 + React 19 + Tailwind CSS v4 + Motion
│   │   ├── app/(site)/       # 首页、动效详情、收藏、登录注册、隐私页与 MCP 接入页
│   │   ├── app/admin/        # 管理员后台页面，数据来自 /api/admin/*
│   │   ├── app/mcp/          # 无状态 Streamable HTTP MCP 入口与 /mcp/setup
│   │   ├── app/api/health/   # 只读健康检查接口 GET /api/health
│   │   ├── app/catalog.json/ # 构建时生成的公开动效目录
│   │   ├── components/       # 页面组件、详情工作台与动效展示组件
│   │   ├── content/effects/  # 动效规格、参数常量、提示词生成器与注册表
│   │   ├── lib/              # 分类检索、URL 参数序列化、i18n、统计、MCP 工具与剪贴板工具
│   │   ├── public/demos/     # 首页演示视频（4 套 mp4 + WebP 海报）
│   │   ├── scripts/          # 提示词批量导出、首页演示视频录制、字体子集生成与浏览器端验收脚本
│   │   └── tests/            # 单元测试（node:test + tsx）
│   └── api/                  # NestJS 11 + Prisma 6 + SQLite
│       ├── prisma/           # schema.prisma、changes/*.sql 与本地 SQLite 数据库
│       ├── scripts/          # 管理员账号与 90 天明细清理脚本
│       ├── src/              # 认证、收藏点赞、复制计数、统计、后台与健康检查
│       └── tests/            # 使用临时 SQLite 的接口测试
├── deploy/                   # Nginx、PM2、安全头配置与更新脚本
├── docs/                     # 架构、数据流图、接口、后台、数据库、验收与计划记录
└── update.cmd                # Windows 一键构建并发布到服务器的入口
```

| 命令 | 说明 |
| --- | --- |
| `npm run dev:web` | 启动 Next.js 前端开发服务器（`http://localhost:3000`） |
| `npm run dev:api` | 启动 NestJS 后端开发服务器（`http://localhost:3001`） |
| `npm run build:web` | 构建前端生产产物 |
| `npm run build:api` | 构建后端生产产物 |
| `npm run db:push` | 将 Prisma schema 推送到数据库 |
| `npm run prisma:generate --workspace @feelcurve/api` | 重新生成 Prisma Client（首次安装依赖或修改 schema 后） |
| `npm test --workspace @feelcurve/web` | 运行前端单元测试（规格、提示词、URL 同步等） |
| `npm run typecheck --workspace @feelcurve/web` | 运行前端 TypeScript 类型检查 |
| `npm test --workspace @feelcurve/api` | 先编译 API，再用临时 SQLite 运行接口测试 |
| `npm run export:prompts --workspace @feelcurve/web` | 批量导出所有动效的 Markdown 提示词到 `packages/web/exports/` |
| `npm run record:hero-demo --workspace @feelcurve/web` | 重录首页演示视频（默认录制 4 套；环境与步骤见下文） |
| `python packages/web/scripts/subset-fonts.py` | 按当前源码重新生成内部品牌字体子集（需要 `fonttools`、`brotli`；新增中文文案后运行，见下文） |
| `node packages/web/scripts/verify-mcp.mjs` | 在本地生产构建上验收 `/mcp` 协议、三个工具与统计隐私 |
| `node packages/web/scripts/verify-copies.mjs` | 在本地生产构建上验收复制按钮、计数和移动端布局 |
| `node packages/web/scripts/verify-interactive.mjs` | 在已启动的站点验收第一批五个交互动效 |
| `node packages/web/scripts/verify-existing-effects.mjs` | 在已启动的站点验收原有 15 项动效的页面与主要交互 |
| `node packages/web/scripts/verify-scroll.mjs` | 检查 5 个滚动动效的桌面和触屏交互 |
| `node packages/web/scripts/verify.mjs` | 对已启动的站点运行浏览器回归脚本（默认 `VERIFY_BASE=http://127.0.0.1:3100`；属于尚未适配当前页面结构的历史脚本，见下文） |

</details>

<details>
<summary><strong>浏览器验收</strong> · 交互、滚动与历史脚本</summary>

### 交互和滚动动效的浏览器验收

用 `npm run dev --workspace @feelcurve/web -- -p 3100` 启动站点，在另一个终端运行 `node packages/web/scripts/verify-interactive.mjs`。已有站点可通过 `VERIFY_BASE` 指定地址。脚本会尝试打开本机 Chrome 或 Edge，也可以用 `CHROME_PATH` 指定浏览器可执行文件。

第一批的脚本检查首页与五个动效详情页的移动端布局，再试拖动回弹、触摸换卡、键盘操作、参数链接、提示词和系统减少动态效果设置。

运行 `node packages/web/scripts/verify-scroll.mjs` 检查第二批的五个滚动动效。脚本在中文桌面和英文触屏视口检查首页卡片、正反向滚动、边界处的页面滚动、导航焦点和减少动态效果设置。两个脚本在断言失败或页面抛出异常时都会以非零状态退出。

### 浏览器端验收（历史脚本）

在效果库搜索 `Effect Atlas` 可查看[四批共 12 个动效](docs/effects/effect-atlas.md)。运行 `node packages/web/scripts/verify-atlas.mjs` 检查卡片和详情页。

第四批夏夏动效可在效果库搜索「夏夏第四批」或 `Xiaxia 4`。在本地生产构建上运行 `node packages/web/scripts/verify-xiaxia-4.mjs`，逐项检查本批仍公开的 45 个动效的卡片、详情和主题切换。

第三批夏夏动效的 20 项卡片与详情检查可运行 `node packages/web/scripts/verify-xiaxia.mjs`。用 `VERIFY_BASE` 指定本地服务地址，默认端口为 3100。来源和验收样例见[引入计划](docs/effects/xiaxia-motion-plan.md)。

仓库还保留一份针对早期页面结构编写的浏览器回归脚本 `packages/web/scripts/verify.mjs`，使用仓库已安装的 `puppeteer-core` 驱动本机无头 Chrome / Edge。它覆盖首页结构与效果库卡片、键盘可达性、详情页滑块与提示词同步、复制与导出下载、分享链接、源码 / 改造版、390×844 触屏视口，以及全部 201 个详情页的 Demo 与提示词渲染。每项输出 `PASS` / `FAIL`，末尾汇总通过数，存在失败项时以非零状态码退出。

> **注意**：该脚本尚未适配当前页面结构，部分断言已经过时，例如要求顶部导航为 `Method` 在 `Effects` 之前、导航字体族包含 `SF Pro Text`。在当前版本上运行会出现 FAIL，因此暂时不能作为通过门禁，只适合作为交互检查项参考或迁移起点。

如需运行（例如迁移脚本时自测），先让站点监听默认地址 `http://127.0.0.1:3100`：

```bash
# 终端 A：生产构建启动
npm run build:web
npm run start --workspace @feelcurve/web -- -p 3100

# 终端 B：运行脚本
node packages/web/scripts/verify.mjs
```

也可以先用 `npm run dev --workspace @feelcurve/web -- -p 3100` 启动开发服务器。支持的环境变量：

- `VERIFY_BASE`：被验收站点的 Origin，默认 `http://127.0.0.1:3100`。
- `CHROME_PATH`：Chrome / Edge 可执行文件路径；未设置时按 macOS、Windows、Linux 的常见安装路径查找，找不到会报错并提示设置该变量。

每次运行的截图、下载文件与临时浏览器 profile 写入 `output/verify-<时间戳>/`。

</details>

<details>
<summary><strong>维护演示视频、README 动图和字体</strong></summary>

### 重录首页演示视频

首页卡片播放的是预录的无声循环视频，素材位于 `packages/web/public/demos/hero-demo-{light,dark}-{zh,en}.mp4` 及对应的 `-poster.webp`。录制时页面通过 `/?hero-record=1` 挂载真实交互工作台，再用真实指针事件完成磁吸、拖动滑块与参数复位。

```bash
# 终端 A：启动被录制的页面（脚本默认 DEMO_BASE=http://127.0.0.1:3100）
npm run dev --workspace @feelcurve/web -- -p 3100

# 终端 B：录制全部 4 套；也可只录指定组合并保留原始帧
npm run record:hero-demo --workspace @feelcurve/web
npm run record:hero-demo --workspace @feelcurve/web -- dark-en --keep-frames
```

录制脚本 `packages/web/scripts/record-hero-demo.mjs` 使用仓库已安装的 `puppeteer-core` 驱动本机 Edge/Chrome（可用 `CHROME_PATH` 指定浏览器），再用 `ffmpeg` 编码 H.264 60fps MP4 并导出 WebP 海报（可用 `FFMPEG_PATH` 指定；找不到时会尝试通过 `python` 导入 `imageio-ffmpeg` 取得其内置 ffmpeg，未安装时先执行 `python -m pip install imageio-ffmpeg`）。`DEMO_BASE` 可指向其他端口；`--keep-frames` 会把原始 JPEG 帧保留在 `output/hero-demo/<variant>/frames/`。录制完成后确认脚本日志显示 `loop delta 0.000px`，并提交更新后的视频与海报。修改首页工作台（`HeroWorkbench` / `HomeHero`）的文案、外观或底色、主题变量或交互参数后应重新录制，避免视频与页面不一致。

### 更新 README 动图

在仓库根目录用支持 `libwebp_anim` 的 FFmpeg 转换两份中文录屏。

```bash
ffmpeg -i packages/web/public/demos/hero-demo-light-zh.mp4 -an -vf fps=20 -c:v libwebp_anim -quality 85 -compression_level 4 -loop 0 docs/readme/light.webp
ffmpeg -i packages/web/public/demos/hero-demo-dark-zh.mp4 -an -vf fps=20 -c:v libwebp_anim -quality 85 -compression_level 4 -loop 0 docs/readme/dark.webp
```

### 字体子集重建

站点使用自托管品牌字体：`IBM Plex Sans SC`（400 / 500 / 600）与 `Smiley Sans`（400 italic，得意黑）。样式在 `packages/web/app/(site)/fonts.css`，四个 WOFF2 子集与 SIL OFL 许可文件位于 `packages/web/app/(site)/fonts/`。

子集由 `packages/web/scripts/subset-fonts.py` 生成：扫描 `packages/web` 下除 `node_modules`、`.next`、`scripts`、`tests` 外的 `.ts` / `.tsx` / `.js` / `.mjs` / `.css` 文件，收集源码中实际出现过的字符，再从 `node_modules/@fontsource` 的完整字体裁出所需字形，因此不需要手工维护字符表。

修改站点中文文案后，请重新生成子集。确认已安装 Python 3 和上述源字体，再在仓库根目录运行以下命令。

```bash
python -m pip install fonttools brotli
python packages/web/scripts/subset-fonts.py
```

脚本会打印字符清单大小以及每个字体的压缩前后体积与字形数。确认 `packages/web/app/(site)/fonts/` 下的 WOFF2 有更新后一并提交。

</details>

## 更多文档

完整索引见 [docs/index.md](docs/index.md)，可以按任务找到入口和完成标准。

- **开始开发**：[架构与核心机制](docs/architecture/architecture.md) · [数据流与统计链路](docs/architecture/data-flow.md) · [新增动效指南](docs/effects/adding-an-effect.md) · [外部动效引入规范](docs/effects/importing-an-effect.md) · [API 本地运行](packages/api/README.md) · [文案规范](docs/design/copywriting.md) · [English guide](README.en.md)
- **接口与数据**：[HTTP 接口参考](docs/backend/api.md) · [管理员与统计口径](docs/admin/admin.md) · [数据库与维护](docs/backend/database.md) · [数据流图](docs/architecture/data-flow.md) · [MCP 接入指南](docs/mcp.md) · [MCP 协议参考](docs/mcp/mcp-protocol.md)
- **检查与发布**：[验收说明](docs/operations/verification.md) · [发布流程](docs/operations/release.md) · [部署与运维](deploy/README.md)
- **参与项目**：[贡献指南](CONTRIBUTING.md) · [安全说明](SECURITY.md) · [变更记录](CHANGELOG.md)
- **动效管理**：[当前动效索引](docs/effects/effect-index.md) · [编号、重排与下线规则](docs/effects/effect-management.md)
- **动效评级**　[当前 201 项评分与应用场景](docs/effects/effect-product-review.md) · [离线截图版](docs/effects/effect-product-review.html)
- **计划与历史记录**：[动效候选清单](docs/effects/effect-roadmap.md) · [动效升级方案](docs/archive/effect-upgrade-plan.md) · [当次验收](docs/archive/effect-upgrade-acceptance.md) · [夏夏动效引入](docs/effects/xiaxia-motion-plan.md) · [SEO 计划](docs/product/seo-upgrade-plan.md)

## 许可

代码采用 [FeelCurve License 1.0](LICENSE)。个人项目和客户项目都能免费使用，也可以修改后随项目分发，包括商用。不能单独出售动效本身，不能移除版权声明，也不能镜像本站或仓库。复制源码时请保留版权声明和许可证引用。提示词、文档等文字内容采用 [CC BY 4.0](LICENSE-CONTENT-CC-BY-4.0)。
