# 第 101 至 150 个动效

> **历史归档**　以下选型和验收样例记录第 101 至 150 项收录时的情况，数量与状态以当前[动效索引](../effects/effect-index.md)为准。

本批按仓库路线图独立实现，使用自绘图形和示例数据。第三至第十批表格中实际还有 14 项，另从备选池选 36 项。只分享滑块参数，选中项、拖动位置、播放进度和删除状态留在当前演示中。

## 验收样例

- 数字步进器初始为 5，步长为 1 时按一次加号得到 6，改成 3 后再按得到 9。下限为 0，上限为 99。
- 看板只有一个任务。向右拖过两列中线，松手后任务进入右列。松手前按 Escape 应留在左列。
- 滚动路径绘制的行程设为 400px。滚动 200px 时描边完成一半，退回顶部后清空。
- 卡片与详情页都可操作，切换主题和语言后仍能辨认当前状态。逐项调节范围见详情页和公开目录。

## 本地验收记录

2026-12-30，Windows 上的 Edge 159 无头浏览器，使用 Next.js 生产构建。运行 `node packages/web/scripts/verify-expansion.mjs`，可通过 `VERIFY_BASE` 指定本地服务地址，脚本默认使用 `http://127.0.0.1:3100`。

- 50 张中文卡片使用 360px 宽的浅色舞台、模拟触屏和减少动态效果设置。50 个英文详情页使用桌面尺寸和正常动画，切换深色、浅色、深色预览。检查页面宽度、按钮响应、拖动和滚动进度。
- 核对看板取消和跨列落点、步进器上下限、星级评分、暂停后画面保持、撤销删除和滚动描线中点。逐项操作见[浏览器脚本](../../packages/web/scripts/verify-expansion.mjs)。
- 另抽查数字步进器、弹性绳索、星轨穿梭、滚动路径绘制、图片百叶窗切换。在详情页更换预设，把第一项调到最大值，复制源码和参数链接，在 320px 宽的页面打开链接，确认两项数值还原。
- 类型检查、Web 测试、API 测试和生产构建通过。公开目录共 150 项。所有新动效仍标为待实测，手机真机、读屏软件和外部项目尚未测试。

## 本批清单

101. [扇形扑克牌 / Card Fan](../../packages/web/content/effects/card-fan/spec.ts)
102. [无限文字跑马灯 / Infinite Marquee](../../packages/web/content/effects/infinite-marquee/spec.ts)
103. [鼠标图片拖尾 / Image Trail](../../packages/web/content/effects/image-trail/spec.ts)
104. [图片像素消散 / Pixel Dissolve](../../packages/web/content/effects/pixel-dissolve/spec.ts)
105. [3D 环形画廊 / 3D Ring Gallery](../../packages/web/content/effects/ring-gallery/spec.ts)
106. [悬挂工牌 / Hanging Badge](../../packages/web/content/effects/hanging-badge/spec.ts)
107. [弹性绳索 / Spring Rope](../../packages/web/content/effects/spring-rope/spec.ts)
108. [物理碰撞气泡 / Bubble Collisions](../../packages/web/content/effects/bubble-collisions/spec.ts)
109. [弹性果冻方块 / Jelly Block](../../packages/web/content/effects/jelly-block/spec.ts)
110. [Bento 网格展开 / Expandable Bento Grid](../../packages/web/content/effects/expandable-bento-grid/spec.ts)
111. [纵向滚动转横向画廊 / Horizontal Scroll Gallery](../../packages/web/content/effects/horizontal-scroll-gallery/spec.ts)
112. [滚动路径绘制 / Scroll Path Drawing](../../packages/web/content/effects/scroll-path-drawing/spec.ts)
113. [遮罩页面转场 / Page Wipe](../../packages/web/content/effects/page-wipe/spec.ts)
114. [看板跨列拖拽 / Kanban Drag and Drop](../../packages/web/content/effects/kanban-drag-drop/spec.ts)
115. [图标形态切换 / Icon Morph](../../packages/web/content/effects/icon-morph/spec.ts)
116. [订阅铃铛 / Notification Bell](../../packages/web/content/effects/notification-bell/spec.ts)
117. [发送纸飞机 / Paper Plane Send](../../packages/web/content/effects/paper-plane-send/spec.ts)
118. [液体填充按钮 / Wave Fill Button](../../packages/web/content/effects/wave-fill-button/spec.ts)
119. [点击水波纹 / Click Ripple](../../packages/web/content/effects/click-ripple/spec.ts)
120. [收藏书签 / Bookmark Toggle](../../packages/web/content/effects/bookmark-toggle/spec.ts)
121. [卡片拆解 / Exploded Card](../../packages/web/content/effects/exploded-card/spec.ts)
122. [卡片悬浮跟随 / Floating Drag Card](../../packages/web/content/effects/floating-drag-card/spec.ts)
123. [卡片洗牌 / Card Shuffle](../../packages/web/content/effects/card-shuffle/spec.ts)
124. [共享元素切换 / Shared Element Transition](../../packages/web/content/effects/shared-element-transition/spec.ts)
125. [文字液态变形 / Liquid Text Morph](../../packages/web/content/effects/liquid-text-morph/spec.ts)
126. [文字路径环绕 / Text on a Path](../../packages/web/content/effects/text-on-path/spec.ts)
127. [文字重力掉落 / Falling Letters](../../packages/web/content/effects/falling-letters/spec.ts)
128. [鼠标文字排斥 / Text Repulsion](../../packages/web/content/effects/text-repulsion/spec.ts)
129. [文字波浪 / Text Wave](../../packages/web/content/effects/text-wave/spec.ts)
130. [星轨穿梭 / Starfield Warp](../../packages/web/content/effects/starfield-warp/spec.ts)
131. [漂浮光斑 / Floating Bokeh](../../packages/web/content/effects/floating-bokeh/spec.ts)
132. [流动等高线 / Animated Contours](../../packages/web/content/effects/animated-contours/spec.ts)
133. [交互粒子漩涡 / Particle Vortex](../../packages/web/content/effects/particle-vortex/spec.ts)
134. [折叠侧边栏 / Collapsible Sidebar](../../packages/web/content/effects/collapsible-sidebar/spec.ts)
135. [底部导航凸起 / Raised Tab Bar](../../packages/web/content/effects/raised-tab-bar/spec.ts)
136. [悬浮操作栏 / Floating Toolbar](../../packages/web/content/effects/floating-toolbar/spec.ts)
137. [数字步进器 / Number Stepper](../../packages/web/content/effects/number-stepper/spec.ts)
138. [密码显示切换 / Password Visibility Toggle](../../packages/web/content/effects/password-visibility/spec.ts)
139. [星级评分 / Star Rating](../../packages/web/content/effects/star-rating/spec.ts)
140. [图片百叶窗切换 / Image Blinds](../../packages/web/content/effects/image-blinds/spec.ts)
141. [黑胶唱片播放器 / Vinyl Player](../../packages/web/content/effects/vinyl-player/spec.ts)
142. [图片悬停变焦 / Hover Zoom](../../packages/web/content/effects/hover-zoom/spec.ts)
143. [滚动分镜切换 / Scroll Story](../../packages/web/content/effects/scroll-story/spec.ts)
144. [双向推入转场 / Page Slide](../../packages/web/content/effects/page-slide/spec.ts)
145. [滚动景深模糊 / Scroll Focus](../../packages/web/content/effects/scroll-focus/spec.ts)
146. [滚动缩小标题栏 / Collapsing Header](../../packages/web/content/effects/collapsing-header/spec.ts)
147. [滚动进度环 / Reading Progress Ring](../../packages/web/content/effects/reading-progress-ring/spec.ts)
148. [加载完成过渡 / Skeleton to Content](../../packages/web/content/effects/skeleton-to-content/spec.ts)
149. [可撤销删除 / Undo Delete](../../packages/web/content/effects/undo-delete/spec.ts)
150. [多选批量操作栏 / Bulk Action Bar](../../packages/web/content/effects/bulk-action-bar/spec.ts)
