# FeelCurve 开源动效引入计划 · 夏夏的 AI 灵感

每项按[外部动效引入规范](importing-an-effect.md)执行。把任务卡填在本计划里，候选表和续做记录只在这里更新。

> **历史接入记录**　第三、四批的数量、分组和逐项表记录接入时版本。后续目录调整退出了 `extend-create`、`capsule-dispenser`、`hourglass-flip`、`paper-shredder`、`balloon-combo` 五项（见[目录调整](catalog-changes.md#退出展示)），当前收录以[动效索引](effect-index.md)和注册表为准。

**第四批**　[新增 50 项](#第四批新增-50-项)，本地目录从 150 项增至 200 项。

**第三批 · 本地接入 20 项。** 新增 20 个独立动效，合并 0 项，仅链接 0 项，本批暂缓 0 项。效果库由 30 项增至 50 项，未部署。详见[逐项记录](#第三批--20-项交互)。

## 两种内容怎么放

按方案 C 分别维护来源目录和 FeelCurve 原生动效。先在本文记录来源，积累一些有用的条目后，再决定是否开放站内灵感库。

| 用户想做什么 | 去哪里 | 可以得到什么 |
| --- | --- | --- |
| 看原作、找同类交互 | 初期链接原作者展馆，后续可增设灵感库 | 作者、期数、交互简介、原作试玩和源码链接 |
| 调参数、复制提示词、看组件代码 | 现有 `/effects` 和动效详情页 | 可复用组件、参数链接、双语提示词和验收清单 |

只有完成适配并上线的组件计入 FeelCurve 动效数量。相同操作换了材质、颜色或图标，优先作为预设。已有组件可以覆盖的交互，先考虑增强原组件。

## 来源与使用范围

调研时，[上游仓库](https://github.com/xiaxia-motion/xiaxia-motion-library)和[在线展馆](https://xiaxia-motion.github.io/xiaxia-motion-library/)列出 38 期、362 组动效，其中 265 组可交互。FeelCurve 的[注册表](../../packages/web/content/effects/registry.ts)有 25 项。[原路线图](effect-roadmap.md)另列了 40 个计划项和 70 个备选。以上数字仅作调研记录，后续以实际版本为准。

- 每项记录作者、期数、原作名、原文件永久链接（含提交 SHA）、许可证、复用范围和对应的 FeelCurve 路径。先看原作是否依赖额外的字体、图片、音乐或第三方代码。
- 复用上游代码时，保留 `Copyright (c) 2026 夏夏的AI灵感` 和完整的 [MIT 许可文本](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/main/LICENSE)，包括免责声明。检查仓库、详情页可复制源码和独立下载包，确保用户单独取得代码时也能拿到声明。只放作者链接不够。
- FeelCurve 自有代码遵循 [FeelCurve License 1.0](../../LICENSE)，自写提示词和文档沿用 [CC BY 4.0](../../LICENSE-CONTENT-CC-BY-4.0)。按实际行为重写提示词。第三方素材单独核对，许可不明时只链接原作。
- [个人站](https://xiaxialab.com/)的 4,818 组组件不默认纳入。截图中的「10 种选色 UI」当时未在公开仓库找到对应版本。第 39 期现已公开，本批选取其中四种不同的选色方式。

## 试点任务 · 拖动加减

「文字与数字」分组下的 `/effects/drag-stepper` 可用于调整购物车数量或预约人数。现有 `digit-roller` 负责展示数字变化。

- 原作是夏夏的AI灵感[第 38 期第 04 项「拉动加减」](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-drag)。[原始文件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/38-count-drag.js)与 [MIT 许可](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/LICENSE)固定到同一提交 `85d21c1b60ab433aefe0d83a0fb74bf4dff1591e`。
- 参考横拖、到达刻度后松手和回中的交互。原作使用 Canvas 2D。FeelCurve 用 React、Pointer Events 和 CSS 独立实现，未复制上游代码、提示词或素材，未引入额外依赖。
- [组件源码](../../packages/web/components/effects/DragStepper.tsx)保留原作出处。[演示](../../packages/web/components/effects/DragStepperDemo.tsx)管理临时计数。[规格](../../packages/web/content/effects/drag-stepper/spec.ts)和[提示词](../../packages/web/content/effects/drag-stepper/prompt.ts)使用同一套调节项。

下表是 FeelCurve 的建议初值，可在试用后调整。

| 调节项 | 默认值 | 建议范围与步长 | 观察方法 |
| --- | --- | --- | --- |
| 触发距离 | 32px | 16–64px，每次 4px | 同样拖动 30px，阈值设为 24px 和 40px 时结果不同 |
| 回中时长 | 180ms | 0–400ms，每次 20ms | 松手后把手回到中间，数值只变一次 |
| 数值步长 | 1 | 1–5，每次 1 | 步长设为 2 时，从 5 向右拖过阈值再松手变成 7 |

演示初值为 5，范围为 0–99。横拖时预览松手后的变化，以松手位置判断。把手回中时允许再次操作。参数链接保存调节项，临时计数和拖动位置不写入链接。

### 试点验收清单

- [ ] 默认设置下向右拖 31px 松手仍为 5，拖 32px 松手变成 6。向左操作对称。
- [ ] 超过阈值再退回、按 Escape 或收到 `pointercancel` 时，数值不变，把手回中。
- [ ] 快速重复拖动，每次松手最多改变一次。步长为 2 时从 98 增加到 99，从 1 减少到 0，边界按钮正确禁用。
- [ ] 手机上横拖可改数，纵向滑动仍能滚动页面。卡片内操作不会误打开详情页。
- [ ] 不拖动也能用加减按钮操作。Tab 能聚焦，Enter 和空格能触发，读屏能获取按钮名称与当前值。
- [ ] 开启减少动态效果时立即回中。中英文、深浅主题下数字从 9 变为 10 时布局保持稳定。
- [ ] 改动三个参数后，演示和提示词同步变化。用新窗口打开参数链接可以还原设置，重置后恢复默认值。

### 本地检查记录

- [单元测试](../../packages/web/tests/interactive-effects.test.ts)覆盖正反向距离、边界截断、不同步长，以及 5 种技术栈选项 × 3 种提示词版本 × 2 种语言的参数链接与验收清单。
- [浏览器回归](../../packages/web/scripts/verify-interactive.mjs)使用无头 Edge，检查卡片触屏、松手边界、撤回、Escape、键盘、上下限及减少动态效果。启动本站后设置 `VERIFY_BASE` 为本地站点地址，在仓库根目录运行 `node packages/web/scripts/verify-interactive.mjs`。
- 另在 390×844 模拟触屏下检查纵向滚动。设为 `?distance=24&returnMs=300&step=2`，从 5 向右拖 30px 得到 7。新标签页保留三项设置，数量回到 5。重置参数后为 32px、180ms、1。已检查中英文切换、深浅舞台、9 到 10 的布局和源码页。
- 上方清单保留给人工复测。手机真机、读屏软件和外部项目尚未实测，公开状态保留「待实测」。

## 第二批 · 五项交互

已在夏夏的AI灵感展馆逐项拖动试玩，逐个核对下表源文件和[同一提交的 MIT 许可](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/LICENSE)。只参考交互，使用 React、CSS 和 SVG 独立实现。未复制原作 Canvas 代码、提示词、字体、图片或音频。源码页展示 React 实现，其他技术栈提供生成提示词。参数链接只带调节项和提示词选项，不保存读数、拖动位置、选中标签、刷新状态或粘贴的源码。

| 原作与源码 | 本地组件和选型 | 参数 | 验收样例 |
| --- | --- | --- | --- |
| [33-02 橡皮筋](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=33-slider-elastic) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/33-slider-elastic.js) | [elastic-slider](../../packages/web/components/effects/ElasticSlider.tsx) 沿用第七批单值滑块。 | stretch 24px（8–32，每步 4），returnMs 280ms（0–600，每步 20） | 从 50% 拉过右端 48px，轨道继续伸长，读数停在 100%。松手回弹，Escape 回到 50%。 |
| [36-01 果冻拉环](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-jelly) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/36-pull-jelly.js) | [pull-to-refresh](../../packages/web/components/effects/PullToRefresh.tsx) 沿用备选的顶部刷新。 | threshold 64px（32–112，每步 8），returnMs 240ms（0–480，每步 20） | 顶部拉 63px 松手不更新，64px 刷新一次。退回、取消、列表已滚动或刷新中不触发。Enter 可刷新。 |
| [37-10 墨滴相连](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-ink) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/37-nav-ink.js) | [nav-indicator](../../packages/web/components/effects/NavIndicator.tsx) 沿用标签切换与测量，增加墨滴预设。 | ink 默认关，duration 260ms（120–500，每步 20），thickness 2px（1–4，每步 1），保留 glow 与 elastic | 开启 ink，260ms 内连切两次，墨滴停在最后一项下方。Home 返回首项，旧链接仍显示指示条。 |
| [34-01 磁吸换挡](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-detent) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/34-knob-detent.js) | [magnetic-knob](../../packages/web/components/effects/MagneticKnob.tsx) 按角度选档，区别于直线拖动。 | arc 270°（180–300，每步 10），snapMs 180ms（0–400，每步 20） | 从第 6 档顺时针转 45°，松手到 8。跨过底部不跳到 0，Escape 撤回，方向键逐档调节。 |
| [33-09 双头滑块](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=33-slider-range) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/33-slider-range.js) | [range-slider](../../packages/web/components/effects/RangeSlider.tsx) 沿用备选的区间选择。 | minGap 120（120–360，每步 60），step 20（10–50，每步 10），单位为当前货币 | 初值 300–900。下限拖至 790 后停在 780，上限不动。Tab 切换手柄，Escape 取消拖动。 |

### 第二批本地检查记录

- 2026-12-27，使用本地 Next.js 服务和无头 Edge。运行 `npm run typecheck --workspace @feelcurve/web` 和 `npm test --workspace @feelcurve/web`，类型检查通过，89 项测试全部通过。[交互测试](../../packages/web/tests/interactive-effects.test.ts)覆盖越界、刷新阈值、旋钮跨过底部、间距取整，以及每项 5 种技术栈选项 × 3 个版本 × 2 种语言的非默认参数、单位、链接和 7 条验收项。改造版分别检查有无源码。
- 设置 `VERIFY_BASE` 为本地站点地址，运行 `node packages/web/scripts/verify-interactive.mjs` 和 `node packages/web/scripts/verify-existing-effects.mjs`。390×844 模拟触屏下，从搜索结果操作每张卡片，再打开详情。1366×840 下检查 63px 与 64px 下拉、重复刷新、旋钮 6 到 8 档、双环 780 到 900 的间距、Escape、键盘和墨滴连续切换。无参数导航仍是指示条，卡片链接为 `/effects/nav-indicator?ink=1`。两个脚本均通过。`node packages/web/scripts/verify-scroll.mjs` 也通过了中英文分组与列表非顶部下拉检查。
- 另用 Playwright 检查中英文、深浅舞台、窄屏布局和源码复制。把最大拉伸设为 32px、下拉距离设为 112px、墨滴时长设为 500ms、旋钮跨度设为 300°、最小间距设为 360。五条参数链接在新标签页打开和刷新后均保留设置，改造版输入框为空，重置后恢复默认值。
- 弹性滑块和双环用原生范围输入，旋钮按 0 到 12 档调节，墨滴落在文字标签下方。下拉刷新用 900ms 本地示例模拟异步列表更新，真实请求由调用方传入。调整价格步长时，最小间距向上取整到整格。
- 另在模拟触屏下开启减少动态效果，5 项均可取消后再次操作。滑块和墨滴导航的纵向滑动保留页面滚动。用可控 Promise 模拟刷新失败、重试成功和卸载后的迟到响应，确认请求互斥且卸载时 AbortSignal 已取消。`python packages/web/scripts/subset-fonts.py` 已重建四份 WOFF2。
- 本地端口 3145 的登录和互动统计请求受 API 跨域限制。手机真机、读屏软件、真实网络失败重试及外部项目尚未验收，保持「待实测」。

## 第三批 · 20 项交互

参考夏夏的AI灵感[提交 103848c 的 MIT 许可](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/LICENSE)。每项仅借鉴下表所述交互，另写 React 组件、示例图形和双语提示词，不使用原作代码、文案、音效、字体和外部素材。源码页提供 React 实现，Vue、原生 JS 和 GSAP 提供对应提示词。分享链接仅保存调节项和提示词选项，不带计数、输入、选中项、读数、展开状态或粘贴的源码。

以下按原作目录编号。伸缩胶囊按商品分别增减和结算，归零后仍保留商品行。原来的拖动加减只调整一个数字，横拖松手才确认，两者分别保留。第二个参数均为过渡时长 duration，默认 240ms，范围 0–600ms，步进 20ms。第一项参数按默认值、范围、步进列出。验收样例使用默认参数，边界、取消和键盘操作另见各规格的验收清单。

| 原作与源码 | 对照与选型 | 参数 | 验收样例 |
| --- | --- | --- | --- |
| [38-09 伸缩胶囊](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-capsule) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/38-count-capsule.js) | [cart-updates](../../packages/web/components/effects/CartUpdates.tsx) 购物车数量更新。两行分别计数并联动合计，区别于 `drag-stepper`。 | width 110px（94–126，每步 4） | 商品数量从 1 减到 0，合计从 12 降到 0，焦点落在加号，再按一次恢复。 |
| [39-03 纸扇色卡](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-fan) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-fan.js) | [color-fan](../../packages/web/components/effects/ColorFan.tsx) 纸扇色卡。五张离散色卡共用支点，区别于 `hue-wheel`。 | spread 104°（80–128，每步 8） | 选第 1 张再选第 5 张，只有最后一张抬起，色号同步。 |
| [39-04 色相圆环](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-wheel) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-wheel.js) | [hue-wheel](../../packages/web/components/effects/HueWheel.tsx) 色相圆环。整圈连续选色并跨过零度，区别于 `rgb-mixer`。 | thickness 18px（10–26，每步 2） | 从 359° 加 1° 回到 0°，反向一步回到 359°。 |
| [39-09 三色推子](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-rgb) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-rgb.js) | [rgb-mixer](../../packages/web/components/effects/RgbMixer.tsx) 三色混合器。三个通道独立混色，区别于 `hue-wheel`。 | step 5（1–17，每步 1） | 红色从 100 调到 105，绿和蓝保持 150 和 200，色号为 #6996C8。 |
| [39-06 壁纸取色](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-loupe) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-loupe.js) | [image-magnifier](../../packages/web/components/effects/ImageMagnifier.tsx) 图片放大镜。从二维位置放大取色，区别于 `image-comparison`。 | zoom 3×（2–6，每步 1） | 从中心向右移 10%，镜内外中心对齐，取色读数随位置变化。 |
| [33-04 心情滑块](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=33-slider-mood) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/33-slider-mood.js) | [mood-slider](../../packages/web/components/effects/MoodSlider.tsx) 心情滑块。五档表情反馈，区别于 `elastic-slider`。 | curve 10px（4–16，每步 2） | 从 3 分调到 5 分，平嘴变笑脸，1 分时变为皱眉。 |
| [32-06 月历](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=32-glow-calendar) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-calendar.js) | [month-picker](../../packages/web/components/effects/MonthPicker.tsx) 翻月日历。按真实月份选择某一天，区别于 `ring-timer`。 | travel 24px（8–48，每步 4） | 从 2024 年 2 月 29 日前进 1 个月，再返回，闰日仍被选中。 |
| [32-11 待办清单](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=32-glow-checklist) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-checklist.js) | [spring-checkbox](../../packages/web/components/effects/SpringCheckbox.tsx) 弹性复选框。多行独立勾选并汇总，区别于 `expandable-status-pill`。 | shrink 20%（5–35，每步 5） | 勾选第 2 行，完成数从 0 变 1，再按一次回到 0。 |
| [32-13 环形计时器](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=32-glow-timer) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-timer.js) | [ring-timer](../../packages/web/components/effects/RingTimer.tsx) 环形计时器。设置时间后持续倒计时，区别于 `magnetic-knob`。 | step 5min（1–5，每步 1） | 从 25 分钟下调到 20，启动 1 秒显示 19:59，暂停后读数不变。 |
| [26-06 拉绳台灯开关](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=26-switch-lamp) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/26-switch-lamp.js) | [pull-cord-switch](../../packages/web/components/effects/PullCordSwitch.tsx) 拉绳灯开关。拉绳松手决定开关，区别于 `jelly-toggle`。 | threshold 36px（16–64，每步 4） | 下拉 35px 松手灯不亮，36px 松手亮灯，再拉一次关闭。 |
| [21-06 验证码](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=21-diffuse-code) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/21-diffuse-code.js) | [verification-code-input](../../packages/web/components/effects/VerificationCodeInput.tsx) 验证码输入框。单输入映射六格，区别于 `character-counter`。 | lift 6px（2–12，每步 2） | 粘贴 12a34567 只保留 123456，退格一次恢复到 5 位。 |
| [21-04 全息通行证](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=21-diffuse-pass) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/21-diffuse-pass.js) | [holographic-card](../../packages/web/components/effects/HolographicCard.tsx) 全息镭射卡片。反光与圆章反向移动，区别于 `tilt-card`。 | shine 60%（20–100，每步 10） | 从左侧移到右侧，彩色反光越过圆章，离开后回到 50% 中点。 |
| [19-09 七日趋势描线与查数](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=19-neumorph-chart) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/19-neumorph-chart.js) | [trend-inspector](../../packages/web/components/effects/TrendInspector.tsx) 趋势图查数。吸附到离散采样点并读数，区别于 `animated-number`。 | radius 5px（3–9，每步 1） | 从第 1 天移到第 2 天，读数从 34 变为 52，标记与折线相交。 |
| [16-10 多行输入与字数反馈](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=16-geo-textarea) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/16-geo-textarea.js) | [character-counter](../../packages/web/components/effects/CharacterCounter.tsx) 多行字数反馈。按字素统计并显示溢出，区别于 `verification-code-input`。 | limit 60（20–120，每步 10） | 输入 1 个表情和 2 个字，显示 3，删除表情后剩 2。 |
| [08-01 流体通知岛](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=08-rm16-01) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/08-rm16-01.js) | [expandable-status-pill](../../packages/web/components/effects/ExpandableStatusPill.tsx) 展开式通知胶囊。展开后逐条标记已读，区别于 `toast-exit`。 | width 244px（204–268，每步 8） | 展开后读完第 1 条，未读数从 3 变 2，收起再展开仍为 2。 |
| [07-04 前后对比滑杆](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=07-rm09-04) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/07-rm09-04.js) | [image-comparison](../../packages/web/components/effects/ImageComparison.tsx) 图片对比滑块。两层图像固定，仅裁切边界移动，区别于 `image-magnifier`。 | size 36px（24–48，每步 4） | 分界线从 50% 拖到 75%，地平线位置不变，右图剩四分之一。 |
| [06-01 环形散开](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=06-rm01-01) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/06-rm01-01.js) | [radial-menu](../../packages/web/components/effects/RadialMenu.tsx) 径向菜单。从中心展开四个入口，区别于 `expandable-status-pill`。 | radius 68px（52–84，每步 4） | 展开 4 个入口，选第 2 项后菜单收起，焦点回到主按钮。 |
| [03-03 共享展开](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=03-rm17-03) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/03-rm17-03.js) | [expandable-card](../../packages/web/components/effects/ExpandableCard.tsx) 卡片展开详情。封面和标题原位展开，区别于 `modal-entrance`。 | width 260px（220–292，每步 8） | 展开 1 张封面，按 Escape 收回，标题与封面回到原位。 |
| [03-04 方向揭幕](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=03-rm17-04) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/03-rm17-04.js) | [directional-reveal](../../packages/web/components/effects/DirectionalReveal.tsx) 方向揭幕。进入与离开方向独立计算，区别于 `expandable-card`。 | travel 110%（100–140，每步 5） | 从左移入、上方离开，遮罩先从左侧进入，再向上退出，连续做 2 次。 |
| [20-26 分隔线擦开搜索框与逐字输入](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=20-brut-search) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/20-brut-search.js) | [expanding-search](../../packages/web/components/effects/ExpandingSearch.tsx) 搜索框展开。展开后输入，收起时归还焦点，区别于 `character-counter`。 | width 236px（196–276，每步 8） | 打开后输入 2 个字，按 Escape 清空收起，焦点回到放大镜。 |

### 第三批本地检查记录

- 2026-12-28，在效果库搜索「夏夏第三批」或 `Xiaxia 3`，打开 `/effects?q=夏夏第三批&batches=2` 可一次查看 20 项。按上表链接检查第 39 期等原作及同版本许可。展馆中伸缩胶囊、纸扇色卡、色相圆环的操作超时，改用同一提交的源文件挂载到本地画布，确认归零和恢复、切换色卡及环形取色。
- `python packages/web/scripts/subset-fonts.py` 重建四份 WOFF2。`npm run prebuild --workspace @feelcurve/web` 更新源码依赖清单。运行 `npm run typecheck --workspace @feelcurve/web` 和 `npm test --workspace @feelcurve/web`，类型检查和 116 项测试通过。[参数测试](../../packages/web/tests/interactive-effects.test.ts)覆盖本批 20 × 5 种技术栈选项 × 3 种提示词版本 × 2 种语言，共 600 种组合，包括非默认参数、单位、链接往返、双语 7 条验收项和改造版有无源码。[边界测试](../../packages/web/tests/selection-effects.test.ts)另测色相零点、颜色取整、闰年、计时刻度、图表分界、字素与遮罩方向。
- 设置 `VERIFY_BASE=http://127.0.0.1:3167`，运行 [verify-xiaxia.mjs](../../packages/web/scripts/verify-xiaxia.mjs)。无头 Edge 159 下，390×844 中文浅色模拟触屏开启减少动态效果，操作卡片后打开详情、切换舞台。1366×900 英文深色下刷新并检查鼠标或键盘操作。逐项调到第一个参数上限及 460ms，在新标签页还原并重置。使用测试页内模拟剪贴板检查复制的源码与链接。脚本还检查 320、390、561、821、1201、1440px 六种宽度，已修正多列卡片里的日历等控件裁切。
- 同一服务下，`node packages/web/scripts/verify-interactive.mjs`、`node packages/web/scripts/verify-scroll.mjs` 和 `node packages/web/scripts/verify-existing-effects.mjs` 均通过。端口 3167 的登录请求受本地 API 跨域限制。未部署，手机真机、读屏软件、系统剪贴板与外部项目尚未验收，保留「待实测」。

- 公开目录返回 50 项。对本批每项请求 `spec.json` 和 `prompt.md`，使用英文 Vue、460ms，确认两处提示词一致且规格均有 7 条验收项。拉绳测试若用单次事件跳过 48px，Edge 模拟触屏偶尔会在下一次点链接时只发出触摸事件，没有 click。改成分 6 次各拉 8px 再松手，连续 4 次进入详情。真机复测时留意快速甩动后立即点击的情况。

## 后续候选与进度

候选按交互去重，具体原作与参数见各批次表格。以下顺序不改变原路线图的批次。

| 顺序 | 参考主题 | 建议处理 | 最值得验证的细节 | 进度 |
| --- | --- | --- | --- | --- |
| 1 | [拉动加减 · 38](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/main/notes/note-38.md) | 新增 `drag-stepper` | 越过阈值后仍可撤回 | 已接入，待真机检查 |
| 2 | [弹性滑块 · 33](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=33) | 沿用[第七批](effect-roadmap.md#batch-7)的 `elastic-slider` | 轨道可拉伸，数值不越界 | 已接入，待真机检查 |
| 3 | [下拉刷新 · 36](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=36) | 备选转入 `pull-to-refresh` | 仅在列表顶部接管下拉，刷新中不能重复触发 | 已接入，待真机检查 |
| 4 | [墨滴相连 · 37](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/main/notes/note-37.md) | 合并到 `nav-indicator?ink=1` | 快速切换时指示器跟上最后一次选择 | 已合并，待真机检查 |
| 5 | [磁吸旋钮 · 34](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=34) | 新增 `magnetic-knob` | 指针跨过角度分界时不跳值，方向键可逐档调节 | 已接入，待真机检查 |
| 6 | [双环区间 · 33](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=33) | 备选转入 `range-slider` | 双手柄分别可聚焦，最小间距始终有效 | 已接入，待真机检查 |
| 7 | [伸缩胶囊 · 38](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=38) | 沿用备选 `cart-updates`，两行商品独立增减并更新合计 | 数量归零收起时，键盘焦点仍有落点 | 已接入，待真机检查 |
| 8 | [点赞 · 35](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=35)与[开关 · 26](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=26) | 对照 `like-burst` 和 `jelly-toggle`，仅换外观的先留作参考 | 拉绳灯和长按连赞均已独立接入 | 待真机检查 |
| 9–26 | 第 39 期选色与其余 14 项 | 见[第三批记录](#第三批--20-项交互) | 逐项复测手势和键盘 | 已接入，待真机检查 |

### 继续引入

从候选表选一项，复制[单项任务卡](importing-an-effect.md#单项任务卡)。先核对原作和许可，再对照路线图选择新增、合并、仅链接或暂缓。

需要接入时，按[新增组件登记表](importing-an-effect.md#新增组件登记表)和[验证步骤](importing-an-effect.md#4-验证并留证)逐项检查。结束时更新上表和下方续做记录，注明已完成的检查和下一步。

## 什么时候做公开灵感库

如果多次选型都需要跨期搜索，且来源记录已能稳定维护，再考虑增设独立入口。建议先用前端静态目录，按主题、作者和可交互性筛选。每条链接到原作，有对应原生组件时再提供站内调参入口。外链失效时标记并复查，不影响站内组件。

初版只展示自写的双语简介和链接，不批量托管 ZIP、嵌入第三方脚本或把整库打进首页。以后若需要同步上游目录，先比较版本差异，人工核对新增内容和授权后再发布。

## 暂停与续做记录

每次结束时更新候选表，并在下表追加一行。记录具体文件或链接，让下次可以直接继续。

| 日期 | 条目 | 已完成与证据 | 下次从哪里开始 |
| --- | --- | --- | --- |
| 2026-12-27 | 计划草案 | 已核对公开仓库、MIT 许可及现有路线图，尚未接入组件 | 第 38 期「拉动加减」，先补原文件永久链接和依赖清单 |
| 2026-12-27 | 第一批 · 拖动加减 | 已接入原生组件，见[本地检查记录](#本地检查记录) | 真机与读屏复测，再核对第 33 期弹性滑块 |
| 2026-12-27 | 第二批 · 第 2 至 6 项 | 新增 4 项，合并 1 项，见[第二批本地检查记录](#第二批本地检查记录) | 真机与读屏复测，再核对第 38 期伸缩胶囊 |
| 2026-12-28 | 第三批 · 第 7 至 26 项 | 新增 20 项，见[第三批本地检查记录](#第三批本地检查记录) | 真机复测拉绳和环形手势，读屏复测购物车归零焦点。再对照 `LikeBurst.tsx` 评估第 35 期长按连赞 |
| 2026-12-31 | 第四批 · 全站第 151 至 200 项 | [来源清单](#第四批新增-50-项)与[本地检查](#第四批本地检查) | 手机真机复测调色与拖动，读屏复测长按、排序和多选 |

## 第四批新增 50 项

参考夏夏的AI灵感公开仓库[提交 4ada2fa 的 MIT 许可](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/LICENSE)。本批仅参考交互，独立编写 React 组件、图形、数据及双语提示词。未复制原作代码、素材、音效或提示词。每行的原件和许可固定到同一版本。接入时新增独立动效 50 项，合并、仅链接与暂缓均为 0 项；其中 5 项后来退出，标记见下表。

沿用备选池的多步骤表单和命令面板。日期区间保留两个端点，区别于单日月历。长按连赞持续累加，区别于点赞粒子开关。靠边悬浮键松手对齐边缘，区别于自由拖动卡片。波形、文件、授权、保存与删除使用本地演示数据。参数链接只保留两项参数和提示词选项，不带输入、选择、文件名、播放位置、计数或粘贴的源码。

波形定位播放与雷达扫描使用 period 4200ms（1200–9600，步进 200）。其余使用 duration 320ms（100–1200，步进 20）。键盘可通过 Tab 聚焦，按钮支持回车或空格，滑杆支持方向键。拖动取消或按 Escape 恢复原值。

| 原作试玩及源码 | 本地组件与操作 | 第一项参数 | 验收样例 |
| --- | --- | --- | --- |
| [折叠路径导航](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-19-air-breadcrumb) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-19-air-breadcrumb.html) | [折叠面包屑](../../packages/web/components/effects/FoldingBreadcrumb.tsx) `folding-breadcrumb` · 点开省略号，选择上级目录让路径缩短 | travel 16px（6–30，步进 2） | 展开后按 Escape 保留全部 4 级。 |
| [月历区间选择](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-21-quiet-calendar) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-21-quiet-calendar.html) | [日期区间选择](../../packages/web/components/effects/DateRangePicker.tsx) `date-range-picker` · 依次点两个日期，色带连起首尾 | radius 8px（2–14，步进 2） | 先点 7 日再点 3 日仍选中 5 天。 |
| [唤醒时间微调器](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-22-calm-time-picker) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-22-calm-time-picker.html) | [时分微调器](../../packages/web/components/effects/TimeAdjuster.tsx) `time-adjuster` · 点按箭头，时分数字分别滚动 | travel 16px（6–30，步进 2） | 分钟从 55 加到 00 时小时不变。 |
| [样稿拖放区](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-23-air-dropzone) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-23-air-dropzone.html) | [文件拖放区](../../packages/web/components/effects/FileDropzone.tsx) `file-dropzone` · 拖入文件或点按添加示例，文件名浮入列表 | lift 10px（4–16，步进 2） | 添加 2 次再撤回剩 1 项，不读取或上传内容。 |
| [提案状态徽标](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-24-status-badges) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-24-status-badges.html) | [状态徽标切换](../../packages/web/components/effects/StatusBadges.tsx) `status-badges` · 点选徽标，状态点和下一步提示一起切换 | size 16px（10–24，步进 2） | 连点第 2 项两次仍显示复核建议。 |
| [空间采样排序表](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-25-quiet-data-table) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-25-quiet-data-table.html) | [表格排序换位](../../packages/web/components/effects/SortableTable.tsx) `sortable-table` · 点列表头，整行滑到新的排名 | radius 8px（2–14，步进 2） | 同一表头点 2 次后顺序反转。 |
| [空间档案目录树](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-26-hairline-tree) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-26-hairline-tree.html) | [文件目录树](../../packages/web/components/effects/FolderTree.tsx) `folder-tree` · 展开目录，点选文件让高亮移到对应行 | travel 16px（6–30，步进 2） | 选第 2 项后折叠再展开，选中状态保留。 |
| [双栏宽度调节](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-30-split-resizer) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-30-split-resizer.html) | [双栏宽度调节](../../packages/web/components/effects/SplitResizer.tsx) `split-resizer` · 拖动分隔线，左右两栏同步伸缩 | thickness 3px（1–5，步进 1） | 拖到边缘仍给另一栏留出 20%。 |
| [快捷键录制框](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-32-shortcut-recorder) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-32-shortcut-recorder.html) | [快捷键录制](../../packages/web/components/effects/ShortcutRecorder.tsx) `shortcut-recorder` · 聚焦录制框，按下组合键让键帽依次出现 | travel 16px（6–30，步进 2） | 单按 Shift 不录入，Escape 撤销本次录制。 |
| [双区保存按钮](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-34-split-capsule) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-34-split-capsule.html) | [分区保存按钮](../../packages/web/components/effects/SplitSave.tsx) `split-save` · 点主键保存，展开箭头选择另存方式 | travel 16px（6–30，步进 2） | 按 Escape 关闭菜单，保存次数不变。 |
| [采光时长统计](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-35-quiet-kpi) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-35-quiet-kpi.html) | [周期柱状图](../../packages/web/components/effects/PeriodBars.tsx) `period-bars` · 切换周期，柱高和合计一起更新 | height 60px（42–80，步进 2） | 切回第 1 组恢复原先的 21。 |
| [命令检索面板](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-37-command-palette) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-37-command-palette.html) | [多状态命令面板](../../packages/web/components/effects/CommandPalette.tsx) `command-palette` · 输入关键词筛选命令，用方向键移动高亮并回车执行 | travel 16px（6–30，步进 2） | 结果为 0 时回车不执行命令。 |
| [色温亮度滑盘](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-38-color-temp-pad) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-38-color-temp-pad.html) | [色温亮度盘](../../packages/web/components/effects/LightPad.tsx) `light-pad` · 在色盘上拖动，横向调色温，纵向调亮度 | size 16px（10–24，步进 2） | 中心显示 4600K 和 50%，取消后回到拖前值。 |
| [文稿修订对比](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-39-text-diff-view) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-39-text-diff-view.html) | [修订对比](../../packages/web/components/effects/RevisionDiff.tsx) `revision-diff` · 切换对比方式，删改文字从行内排到两侧 | gap 10px（4–20，步进 2） | 切换 2 次后两处标记都还在。 |
| [五日计划甘特图](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-40-week-gantt) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-40-week-gantt.html) | [甘特排期图](../../packages/web/components/effects/GanttSchedule.tsx) `gantt-schedule` · 选择任务条，条形展开并显示起止日期 | radius 8px（2–14，步进 2） | 第 2 项从第 2 天排到第 4 天，占 60%。 |
| [批注跟进列表](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-44-annotation-feed) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-44-annotation-feed.html) | [批注跟进](../../packages/web/components/effects/CommentFeed.tsx) `comment-feed` · 输入批注并回车，新消息从下方浮入 | lift 10px（4–16，步进 2） | 提交空格不增加条数，中文选词回车不发送。 |
| [四维环境雷达图](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-45-air-radar) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-45-air-radar.html) | [四维雷达图](../../packages/web/components/effects/RadarProfile.tsx) `radar-profile` · 切换样本，四个顶点沿各自的轴移动 | thickness 3px（1–5，步进 1） | 第 2 组顶部从 80% 缩至 40%。 |
| [波形播放器示意](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-46-soundscape-player) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-46-soundscape-player.html) | [波形定位播放](../../packages/web/components/effects/WaveformSeek.tsx) `waveform-seek` · 点播放让波形逐段亮起，拖动可跳转 | height 60px（42–80，步进 2） | 暂停后拖到 50%，进度保持在中点。 |
| [材质多选下拉框](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-48-multi-material-select) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-48-multi-material-select.html) | [多选下拉框](../../packages/web/components/effects/MultiSelectMenu.tsx) `multi-select-menu` · 展开选单，勾选多项让汇总数字更新 | lift 10px（4–16，步进 2） | 选中 2 项后取消 1 项，收起仍显示 1。 |
| [单日记录时间线](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-50-vertical-timeline) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-50-vertical-timeline.html) | [日程时间线](../../packages/web/components/effects/EventTimeline.tsx) `event-timeline` · 点时间节点，进度线延伸到对应记录 | size 16px（10–24，步进 2） | 从末项返回中间，线长恢复到 50%。 |
| [设备运行状态条](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-52-device-health-bar) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-52-device-health-bar.html) | [设备运行记录](../../packages/web/components/effects/UptimeHistory.tsx) `uptime-history` · 切换设备，再点日期柱查看在线率 | height 60px（42–80，步进 2） | 第 1 天从 98% 切换为 76%。 |
| [分页与快速跳页](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-54-quiet-pagination) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-54-quiet-pagination.html) | [快速跳页](../../packages/web/components/effects/PageJump.tsx) `page-jump` · 输入页码并确认，页标滑到新位置 | size 16px（10–24，步进 2） | 输入 15 停在 12，输入 0 回到 1。 |
| [双栏清单移选器](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-56-transfer-list) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-56-transfer-list.html) | [双栏移选器](../../packages/web/components/effects/TransferList.tsx) `transfer-list` · 选中条目并点箭头，条目移到另一栏 | gap 10px（4–20，步进 2） | 移出 2 项再退回 1 项，右侧只留 1 项。 |
| [建筑线稿灯箱](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-57-gallery-lightbox) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-57-gallery-lightbox.html) | [相册灯箱](../../packages/web/components/effects/GalleryLightbox.tsx) `gallery-lightbox` · 点缩略图打开灯箱，切换照片后再点图放大 | zoom 150%（120–200，步进 10） | 第 3 张向后翻回第 1 张，Escape 关闭。 |
| [星级评分分布](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-58-rating-distribution) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-58-rating-distribution.html) | [星级分布](../../packages/web/components/effects/RatingDistribution.tsx) `rating-distribution` · 点一档星级突出对应条形，再点恢复总览 | thickness 3px（1–5，步进 1） | 5 星显示 10 条，占 50%，取消后共 20 条。 |
| [协作成员头像组](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-60-avatar-ring-group) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-60-avatar-ring-group.html) | [协作头像组](../../packages/web/components/effects/AvatarGroup.tsx) `avatar-group` · 点头像或按方向键，当前成员浮起并显示分工 | overlap 12px（2–20，步进 2） | 从第 1 人向左切到第 4 人。 |
| [嵌套批注回复树](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-61-nested-comments) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-61-nested-comments.html) | [嵌套回复树](../../packages/web/components/effects/ReplyThread.tsx) `reply-thread` · 展开子回复，再输入文字把回复挂到原文下 | travel 16px（6–30，步进 2） | 追加 1 条后折叠再展开仍有 2 条。 |
| [双向单位换算](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-63-unit-converter) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-63-unit-converter.html) | [双向单位换算](../../packages/web/components/effects/UnitConverter.tsx) `unit-converter` · 编辑任一侧长度，另一侧的结果随之跳动 | lift 10px（4–16，步进 2） | 输入 25.4 厘米显示 10 英寸，清空后两侧都空。 |
| [空间偏好问卷](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-65-quiet-wizard) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-65-quiet-wizard.html) | [多步骤表单](../../packages/web/components/effects/MultiStepForm.tsx) `multi-step-form` · 逐步选择偏好，前进和返回时内容反向滑动 | travel 16px（6–30，步进 2） | 从第 3 屏返回第 2 屏保留原选项。 |
| [角色权限矩阵](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-66-permission-matrix) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-66-permission-matrix.html) | [权限矩阵](../../packages/web/components/effects/PermissionMatrix.tsx) `permission-matrix` · 逐格勾选或整列切换，统计数字同步变化 | size 16px（10–24，步进 2） | 空列点 1 次增加 2 项，再点回到 0。 |
| [存储配额条](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-67-storage-quota) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-67-storage-quota.html) | [分段存储配额](../../packages/web/components/effects/StorageQuota.tsx) `storage-quota` · 点容量图例，对应色段抬起并显示占用 | lift 10px（4–16，步进 2） | 总量 100GB，用掉 45GB 和 25GB 后剩 30GB。 |
| [文稿高亮检索](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-68-highlight-search) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-68-highlight-search.html) | [文内高亮检索](../../packages/web/components/effects/HighlightSearch.tsx) `highlight-search` · 输入关键词，匹配文字逐处亮起 | lift 10px（4–16，步进 2） | 输入句点只匹配句点，清空后命中数为 0。 |
| [空档案引导卡](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-70-empty-guide-switch) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-70-empty-guide-switch.html) | [空档案引导](../../packages/web/components/effects/EmptyLibrary.tsx) `empty-library` · 载入示例，空文件夹展开成两份档案 | travel 16px（6–30，步进 2） | 载入再清空后条数从 2 回到 0。 |
| [居家场景预设](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-71-scene-preset-bar) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-71-scene-preset-bar.html) | [场景联动开关](../../packages/web/components/effects/ScenePresets.tsx) `scene-presets` · 选择场景联动开关，手动修改后显示自定义 | travel 16px（6–30，步进 2） | 切到夜间后开灯显示自定义，再选夜间关闭灯。 |
| [画幅构图参考板](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=40-nordic-72-ratio-grid-board) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/40-nordic-72-ratio-grid-board.html) | [画幅构图参考板](../../packages/web/components/effects/CompositionGrid.tsx) `composition-grid` · 切换画幅和网格，辅助线滑到新的构图位置 | thickness 3px（1–5，步进 1） | 切换到 1:1 后宽高相同，辅助线不越界。 |
| [靠边吸附](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-snap) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/41-fab-snap.html) | [靠边悬浮键](../../packages/web/components/effects/EdgeDock.tsx) `edge-dock` · 横拖悬浮键，松手后滑到最近一侧 | inset 12px（6–30，步进 2） | 拖过中线按 Escape 回到原侧，单击只换边 1 次。 |
| [伸展新建](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-extend) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/41-fab-extend.html) | [伸展新建键](../../packages/web/components/effects/ExtendCreate.tsx) `extend-create`（已退出） · 先点加号展开文字，再点一次新增条目 | width 150px（120–200，步进 10） | 按 1 次不新增，按 2 次只新增 1 项。 |
| [翻面切换](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=41-fab-flip) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/41-fab-flip.html) | [视图翻面键](../../packages/web/components/effects/ViewFlip.tsx) `view-flip` · 点翻面键，内容在列表和网格之间换位 | radius 8px（2–14，步进 2） | 连切 2 次，四张图回到原位置。 |
| [长按连赞](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=35-like-hold) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/35-like-hold.js) | [长按连赞](../../packages/web/components/effects/HoldToLike.tsx) `hold-to-like` · 按住爱心连续加赞，松手停在当前数 | interval 160ms（80–320，步进 20） | 松手后等待 2 个间隔，计数不再增加。 |
| [光圈收放](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-aperture) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/34-knob-aperture.js) | [镜头光圈](../../packages/web/components/effects/ApertureControl.tsx) `aperture-control` · 拖动光圈刻度，叶片转动并改变进光孔径 | angle 30°（10–50，步进 5） | 从 f/2 调到 f/8 时中心孔径变小。 |
| [扭蛋机](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-capsule) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/34-knob-capsule.js) | [扭蛋出球](../../packages/web/components/effects/CapsuleDispenser.tsx) `capsule-dispenser`（已退出） · 转动手柄，彩球从出口落下 | travel 16px（6–30，步进 2） | 点 3 次只掉出 3 颗，第 4 颗回到首色。 |
| [日出时钟](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=31-clock-sunrise) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/31-clock-sunrise.js) | [日出时钟](../../packages/web/components/effects/SunriseClock.tsx) `sunrise-clock` · 向上拖动升起太阳，让时钟走到正午 | travel 16px（6–30，步进 2） | 到达 12 点后继续向上不再增加。 |
| [翻转沙漏](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=31-clock-hourglass) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/31-clock-hourglass.js) | [翻转沙漏](../../packages/web/components/effects/HourglassFlip.tsx) `hourglass-flip`（已退出） · 点按翻转沙漏，沙粒从上半部流到下半部 | thickness 3px（1–5，步进 1） | 连续翻转 2 次，最后沙堆仍落在下方。 |
| [雷达扫描](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=30-loading-radar) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/30-loading-radar.js) | [雷达扫描](../../packages/web/components/effects/RadarSweep.tsx) `radar-sweep` · 点按暂停扫描，光束经过目标时亮点增强 | beam 60°（20–100，步进 10） | 每周期旋转 360°，暂停后角度不变。 |
| [碎纸机删除](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-shred) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/29-button-shred.js) | [碎纸机删除](../../packages/web/components/effects/PaperShredder.tsx) `paper-shredder`（已退出） · 点删除让纸页滑入槽口，纸条从下方落下 | strips 8（4–12，步进 1） | 复位后只显示 1 张完整纸页。 |
| [气球连击](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=29-button-balloon) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/29-button-balloon.js) | [气球连击](../../packages/web/components/effects/BalloonCombo.tsx) `balloon-combo`（已退出） · 连点充气，第 3 下气球爆开彩带 | spread 52px（36–64，步进 4） | 第 4 次重新从 1 开始。 |
| [博朗静音键音量](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-braun) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/28-volume-braun.js) | [静音记忆滑杆](../../packages/web/components/effects/MuteMemory.tsx) `mute-memory` · 调节音量后静音，再点恢复上次音量 | thickness 3px（1–5，步进 1） | 设为 60% 后静音再恢复仍为 60%。 |
| [复古分贝针表音量](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=28-volume-dbmeter) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/28-volume-dbmeter.js) | [分贝指针表](../../packages/web/components/effects/DecibelMeter.tsx) `decibel-meter` · 拖动增益，指针摆入红区后亮起峰值灯 | arc 120°（90–150，步进 10） | 低于 0dB 熄灯，达到 0dB 亮灯。 |
| [目光追踪](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=01-rm11-01) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/01-rm11-01.js) | [目光追踪](../../packages/web/components/effects/GazeTracking.tsx) `gaze-tracking` · 移动指针，两只眼睛跟随目标，移出后回正 | reach 10px（4–16，步进 2） | 移出后两个瞳孔偏移都回到 0。 |
| [字面受压](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=01-rm11-02) · [原件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/4ada2fa739f9acbecfd5eeab1efd61d9849e9bbb/source/01-rm11-02.js) | [字面受压](../../packages/web/components/effects/TypePressure.tsx) `type-pressure` · 沿文字移动，靠近指针的字被压扁 | depth 50%（20–70，步进 5） | 移出后所有字的纵向比例回到 1。 |

### 第四批本地检查

2026-12-31，Windows 本地生产构建。接入时使用效果库检索词「夏夏第四批」或 `Xiaxia 4` 均得到 50 项，按分组为按钮与开关 14 项、文字与数字 8 项、内容与反馈 16 项、卡片与布局 12 项。后续退出 5 项后，数量以当前目录为准。

- 已生成 Prisma Client、更新源码依赖清单并重建 4 个字体子集。Web 类型检查、生产构建、138 项 Web 测试和 47 项 API 测试通过。新增动效覆盖 1,500 种非默认参数的提示词组合及参数链接还原。
- 设置 `VERIFY_BASE` 后运行 `node packages/web/scripts/verify-xiaxia-4.mjs`。无头 Edge 通过 50 个中文浅色窄屏卡片和 50 个英文深色桌面详情的操作断言。卡片开启减少动态效果。详情检查预览主题独立切换、预设、微调、模拟剪贴板复制源码和参数链接、重新打开链接及重置。
- 另在中英文合集页逐项加载 50 张卡片，检查 320、390、561、821、1201、1440px 六档宽度，未发现控件超出预览边界。模拟触屏抽查长按连赞、靠边悬浮键、日期区间选择和色温亮度盘。首页、隐私页和 404 页已抽查两种语言。
- 未部署。手机真机、读屏软件与真实 Cursor / Claude Code 项目仍待实测。
