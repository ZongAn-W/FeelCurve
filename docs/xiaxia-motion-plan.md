# FeelCurve 开源动效引入计划 · 夏夏的 AI 灵感

每项按[外部动效引入规范](importing-an-effect.md)执行。把任务卡填在本计划里，候选表和续做记录只在这里更新。

**第三批 · 本地接入 20 项。** 新增 20 个独立动效，合并 0 项，仅链接 0 项，本批暂缓 0 项。效果库由 30 项增至 50 项，未部署。详见[逐项记录](#第三批--20-项交互)。

**下次从这里开始**　先用手机和读屏软件复测，再对照 `like-burst` 评估第 35 期「长按连赞」的按住累加、松手停止和取消行为。第 26 期已选用拉绳灯，其他仅换外观的开关继续暂缓。

## 两种内容怎么放

按方案 C 分别维护来源目录和 FeelCurve 原生动效。先在本文记录来源，积累一些有用的条目后，再决定是否开放站内灵感库。

| 用户想做什么 | 去哪里 | 可以得到什么 |
| --- | --- | --- |
| 看原作、找同类交互 | 初期链接原作者展馆，后续可增设灵感库 | 作者、期数、交互简介、原作试玩和源码链接 |
| 调参数、复制提示词、看组件代码 | 现有 `/effects` 和动效详情页 | 可复用组件、参数链接、双语提示词和验收清单 |

只有完成适配并上线的组件计入 FeelCurve 动效数量。相同操作换了材质、颜色或图标，优先作为预设。已有组件可以覆盖的交互，先考虑增强原组件。

## 来源与使用范围

调研时，[上游仓库](https://github.com/xiaxia-motion/xiaxia-motion-library)和[在线展馆](https://xiaxia-motion.github.io/xiaxia-motion-library/)列出 38 期、362 组动效，其中 265 组可交互。FeelCurve 的[注册表](../packages/web/content/effects/registry.ts)有 25 项。[原路线图](effect-roadmap.md)另列了 40 个计划项和 70 个备选。以上数字仅作调研记录，后续以实际版本为准。

- 每项记录作者、期数、原作名、原文件永久链接（含提交 SHA）、许可证、复用范围和对应的 FeelCurve 路径。先看原作是否依赖额外的字体、图片、音乐或第三方代码。
- 复用上游代码时，保留 `Copyright (c) 2026 夏夏的AI灵感` 和完整的 [MIT 许可文本](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/main/LICENSE)，包括免责声明。检查仓库、详情页可复制源码和独立下载包，确保用户单独取得代码时也能拿到声明。只放作者链接不够。
- FeelCurve 自有代码遵循 [FeelCurve License 1.0](../LICENSE)，自写提示词和文档沿用 [CC BY 4.0](../LICENSE-CONTENT-CC-BY-4.0)。按实际行为重写提示词。第三方素材单独核对，许可不明时只链接原作。
- [个人站](https://xiaxialab.com/)的 4,818 组组件不默认纳入。截图中的「10 种选色 UI」当时未在公开仓库找到对应版本。第 39 期现已公开，本批选取其中四种不同的选色方式。

## 试点任务 · 拖动加减

「文字与数字」分组下的 `/effects/drag-stepper` 可用于调整购物车数量或预约人数。现有 `digit-roller` 负责展示数字变化。

- 原作是夏夏的AI灵感[第 38 期第 04 项「拉动加减」](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-drag)。[原始文件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/38-count-drag.js)与 [MIT 许可](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/LICENSE)固定到同一提交 `85d21c1b60ab433aefe0d83a0fb74bf4dff1591e`。
- 参考横拖、到达刻度后松手和回中的交互。原作使用 Canvas 2D。FeelCurve 用 React、Pointer Events 和 CSS 独立实现，未复制上游代码、提示词或素材，未引入额外依赖。
- [组件源码](../packages/web/components/effects/DragStepper.tsx)保留原作出处。[演示](../packages/web/components/effects/DragStepperDemo.tsx)管理临时计数。[规格](../packages/web/content/effects/drag-stepper/spec.ts)和[提示词](../packages/web/content/effects/drag-stepper/prompt.ts)使用同一套调节项。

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

- [单元测试](../packages/web/tests/interactive-effects.test.ts)覆盖正反向距离、边界截断、不同步长，以及 5 种技术栈选项 × 3 种提示词版本 × 2 种语言的参数链接与验收清单。
- [浏览器回归](../packages/web/scripts/verify-interactive.mjs)使用无头 Edge，检查卡片触屏、松手边界、撤回、Escape、键盘、上下限及减少动态效果。启动本站后设置 `VERIFY_BASE` 为本地站点地址，在仓库根目录运行 `node packages/web/scripts/verify-interactive.mjs`。
- 另在 390×844 模拟触屏下检查纵向滚动。设为 `?distance=24&returnMs=300&step=2`，从 5 向右拖 30px 得到 7。新标签页保留三项设置，数量回到 5。重置参数后为 32px、180ms、1。已检查中英文切换、深浅舞台、9 到 10 的布局和源码页。
- 上方清单保留给人工复测。手机真机、读屏软件和外部项目尚未实测，公开状态保留「待实测」。

## 第二批 · 五项交互

已在夏夏的AI灵感展馆逐项拖动试玩，逐个核对下表源文件和[同一提交的 MIT 许可](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/LICENSE)。只参考交互，使用 React、CSS 和 SVG 独立实现。未复制原作 Canvas 代码、提示词、字体、图片或音频。源码页展示 React 实现，其他技术栈提供生成提示词。参数链接只带调节项和提示词选项，不保存读数、拖动位置、选中标签、刷新状态或粘贴的源码。

| 原作与源码 | 本地组件和选型 | 参数 | 验收样例 |
| --- | --- | --- | --- |
| [33-02 橡皮筋](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=33-slider-elastic) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/33-slider-elastic.js) | [elastic-slider](../packages/web/components/effects/ElasticSlider.tsx) 沿用第七批单值滑块。 | stretch 24px（8–32，每步 4），returnMs 280ms（0–600，每步 20） | 从 50% 拉过右端 48px，轨道继续伸长，读数停在 100%。松手回弹，Escape 回到 50%。 |
| [36-01 果冻拉环](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=36-pull-jelly) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/36-pull-jelly.js) | [pull-to-refresh](../packages/web/components/effects/PullToRefresh.tsx) 沿用备选的顶部刷新。 | threshold 64px（32–112，每步 8），returnMs 240ms（0–480，每步 20） | 顶部拉 63px 松手不更新，64px 刷新一次。退回、取消、列表已滚动或刷新中不触发。Enter 可刷新。 |
| [37-10 墨滴相连](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=37-nav-ink) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/37-nav-ink.js) | [nav-indicator](../packages/web/components/effects/NavIndicator.tsx) 沿用标签切换与测量，增加墨滴预设。 | ink 默认关，duration 260ms（120–500，每步 20），thickness 2px（1–4，每步 1），保留 glow 与 elastic | 开启 ink，260ms 内连切两次，墨滴停在最后一项下方。Home 返回首项，旧链接仍显示指示条。 |
| [34-01 磁吸换挡](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=34-knob-detent) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/34-knob-detent.js) | [magnetic-knob](../packages/web/components/effects/MagneticKnob.tsx) 按角度选档，区别于直线拖动。 | arc 270°（180–300，每步 10），snapMs 180ms（0–400，每步 20） | 从第 6 档顺时针转 45°，松手到 8。跨过底部不跳到 0，Escape 撤回，方向键逐档调节。 |
| [33-09 双头滑块](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=33-slider-range) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/33-slider-range.js) | [range-slider](../packages/web/components/effects/RangeSlider.tsx) 沿用备选的区间选择。 | minGap 120（120–360，每步 60），step 20（10–50，每步 10），单位为当前货币 | 初值 300–900。下限拖至 790 后停在 780，上限不动。Tab 切换手柄，Escape 取消拖动。 |

### 第二批本地检查记录

- 2026-12-27，使用本地 Next.js 服务和无头 Edge。运行 `npm run typecheck --workspace @feelcurve/web` 和 `npm test --workspace @feelcurve/web`，类型检查通过，89 项测试全部通过。[交互测试](../packages/web/tests/interactive-effects.test.ts)覆盖越界、刷新阈值、旋钮跨过底部、间距取整，以及每项 5 种技术栈选项 × 3 个版本 × 2 种语言的非默认参数、单位、链接和 7 条验收项。改造版分别检查有无源码。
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
| [38-09 伸缩胶囊](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=38-count-capsule) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/38-count-capsule.js) | [cart-updates](../packages/web/components/effects/CartUpdates.tsx) 购物车数量更新。两行分别计数并联动合计，区别于 `drag-stepper`。 | width 110px（94–126，每步 4） | 商品数量从 1 减到 0，合计从 12 降到 0，焦点落在加号，再按一次恢复。 |
| [39-03 纸扇色卡](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-fan) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-fan.js) | [color-fan](../packages/web/components/effects/ColorFan.tsx) 纸扇色卡。五张离散色卡共用支点，区别于 `hue-wheel`。 | spread 104°（80–128，每步 8） | 选第 1 张再选第 5 张，只有最后一张抬起，色号同步。 |
| [39-04 色相圆环](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-wheel) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-wheel.js) | [hue-wheel](../packages/web/components/effects/HueWheel.tsx) 色相圆环。整圈连续选色并跨过零度，区别于 `rgb-mixer`。 | thickness 18px（10–26，每步 2） | 从 359° 加 1° 回到 0°，反向一步回到 359°。 |
| [39-09 三色推子](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-rgb) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-rgb.js) | [rgb-mixer](../packages/web/components/effects/RgbMixer.tsx) 三色混合器。三个通道独立混色，区别于 `hue-wheel`。 | step 5（1–17，每步 1） | 红色从 100 调到 105，绿和蓝保持 150 和 200，色号为 #6996C8。 |
| [39-06 壁纸取色](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=39-color-loupe) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-loupe.js) | [image-magnifier](../packages/web/components/effects/ImageMagnifier.tsx) 图片放大镜。从二维位置放大取色，区别于 `image-comparison`。 | zoom 3×（2–6，每步 1） | 从中心向右移 10%，镜内外中心对齐，取色读数随位置变化。 |
| [33-04 心情滑块](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=33-slider-mood) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/33-slider-mood.js) | [mood-slider](../packages/web/components/effects/MoodSlider.tsx) 心情滑块。五档表情反馈，区别于 `elastic-slider`。 | curve 10px（4–16，每步 2） | 从 3 分调到 5 分，平嘴变笑脸，1 分时变为皱眉。 |
| [32-06 月历](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=32-glow-calendar) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-calendar.js) | [month-picker](../packages/web/components/effects/MonthPicker.tsx) 翻月日历。按真实月份选择某一天，区别于 `ring-timer`。 | travel 24px（8–48，每步 4） | 从 2024 年 2 月 29 日前进 1 个月，再返回，闰日仍被选中。 |
| [32-11 待办清单](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=32-glow-checklist) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-checklist.js) | [spring-checkbox](../packages/web/components/effects/SpringCheckbox.tsx) 弹性复选框。多行独立勾选并汇总，区别于 `expandable-status-pill`。 | shrink 20%（5–35，每步 5） | 勾选第 2 行，完成数从 0 变 1，再按一次回到 0。 |
| [32-13 环形计时器](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=32-glow-timer) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-timer.js) | [ring-timer](../packages/web/components/effects/RingTimer.tsx) 环形计时器。设置时间后持续倒计时，区别于 `magnetic-knob`。 | step 5min（1–5，每步 1） | 从 25 分钟下调到 20，启动 1 秒显示 19:59，暂停后读数不变。 |
| [26-06 拉绳台灯开关](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=26-switch-lamp) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/26-switch-lamp.js) | [pull-cord-switch](../packages/web/components/effects/PullCordSwitch.tsx) 拉绳灯开关。拉绳松手决定开关，区别于 `jelly-toggle`。 | threshold 36px（16–64，每步 4） | 下拉 35px 松手灯不亮，36px 松手亮灯，再拉一次关闭。 |
| [21-06 验证码](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=21-diffuse-code) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/21-diffuse-code.js) | [verification-code-input](../packages/web/components/effects/VerificationCodeInput.tsx) 验证码输入框。单输入映射六格，区别于 `character-counter`。 | lift 6px（2–12，每步 2） | 粘贴 12a34567 只保留 123456，退格一次恢复到 5 位。 |
| [21-04 全息通行证](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=21-diffuse-pass) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/21-diffuse-pass.js) | [holographic-card](../packages/web/components/effects/HolographicCard.tsx) 全息镭射卡片。反光与圆章反向移动，区别于 `tilt-card`。 | shine 60%（20–100，每步 10） | 从左侧移到右侧，彩色反光越过圆章，离开后回到 50% 中点。 |
| [19-09 七日趋势描线与查数](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=19-neumorph-chart) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/19-neumorph-chart.js) | [trend-inspector](../packages/web/components/effects/TrendInspector.tsx) 趋势图查数。吸附到离散采样点并读数，区别于 `animated-number`。 | radius 5px（3–9，每步 1） | 从第 1 天移到第 2 天，读数从 34 变为 52，标记与折线相交。 |
| [16-10 多行输入与字数反馈](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=16-geo-textarea) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/16-geo-textarea.js) | [character-counter](../packages/web/components/effects/CharacterCounter.tsx) 多行字数反馈。按字素统计并显示溢出，区别于 `verification-code-input`。 | limit 60（20–120，每步 10） | 输入 1 个表情和 2 个字，显示 3，删除表情后剩 2。 |
| [08-01 流体通知岛](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=08-rm16-01) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/08-rm16-01.js) | [expandable-status-pill](../packages/web/components/effects/ExpandableStatusPill.tsx) 展开式通知胶囊。展开后逐条标记已读，区别于 `toast-exit`。 | width 244px（204–268，每步 8） | 展开后读完第 1 条，未读数从 3 变 2，收起再展开仍为 2。 |
| [07-04 前后对比滑杆](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=07-rm09-04) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/07-rm09-04.js) | [image-comparison](../packages/web/components/effects/ImageComparison.tsx) 图片对比滑块。两层图像固定，仅裁切边界移动，区别于 `image-magnifier`。 | size 36px（24–48，每步 4） | 分界线从 50% 拖到 75%，地平线位置不变，右图剩四分之一。 |
| [06-01 环形散开](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=06-rm01-01) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/06-rm01-01.js) | [radial-menu](../packages/web/components/effects/RadialMenu.tsx) 径向菜单。从中心展开四个入口，区别于 `expandable-status-pill`。 | radius 68px（52–84，每步 4） | 展开 4 个入口，选第 2 项后菜单收起，焦点回到主按钮。 |
| [03-03 共享展开](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=03-rm17-03) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/03-rm17-03.js) | [expandable-card](../packages/web/components/effects/ExpandableCard.tsx) 卡片展开详情。封面和标题原位展开，区别于 `modal-entrance`。 | width 260px（220–292，每步 8） | 展开 1 张封面，按 Escape 收回，标题与封面回到原位。 |
| [03-04 方向揭幕](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=03-rm17-04) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/03-rm17-04.js) | [directional-reveal](../packages/web/components/effects/DirectionalReveal.tsx) 方向揭幕。进入与离开方向独立计算，区别于 `expandable-card`。 | travel 110%（100–140，每步 5） | 从左移入、上方离开，遮罩先从左侧进入，再向上退出，连续做 2 次。 |
| [20-26 分隔线擦开搜索框与逐字输入](https://xiaxia-motion.github.io/xiaxia-motion-library/#item=20-brut-search) · [源码](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/20-brut-search.js) | [expanding-search](../packages/web/components/effects/ExpandingSearch.tsx) 搜索框展开。展开后输入，收起时归还焦点，区别于 `character-counter`。 | width 236px（196–276，每步 8） | 打开后输入 2 个字，按 Escape 清空收起，焦点回到放大镜。 |

### 第三批本地检查记录

- 2026-12-28，在效果库搜索「夏夏第三批」或 `Xiaxia 3`，打开 `/effects?q=夏夏第三批&batches=2` 可一次查看 20 项。按上表链接检查第 39 期等原作及同版本许可。展馆中伸缩胶囊、纸扇色卡、色相圆环的操作超时，改用同一提交的源文件挂载到本地画布，确认归零和恢复、切换色卡及环形取色。
- `python packages/web/scripts/subset-fonts.py` 重建四份 WOFF2。`npm run prebuild --workspace @feelcurve/web` 更新源码依赖清单。运行 `npm run typecheck --workspace @feelcurve/web` 和 `npm test --workspace @feelcurve/web`，类型检查和 116 项测试通过。[参数测试](../packages/web/tests/interactive-effects.test.ts)覆盖本批 20 × 5 种技术栈选项 × 3 种提示词版本 × 2 种语言，共 600 种组合，包括非默认参数、单位、链接往返、双语 7 条验收项和改造版有无源码。[边界测试](../packages/web/tests/selection-effects.test.ts)另测色相零点、颜色取整、闰年、计时刻度、图表分界、字素与遮罩方向。
- 设置 `VERIFY_BASE=http://127.0.0.1:3167`，运行 [verify-xiaxia.mjs](../packages/web/scripts/verify-xiaxia.mjs)。无头 Edge 159 下，390×844 中文浅色模拟触屏开启减少动态效果，操作卡片后打开详情、切换舞台。1366×900 英文深色下刷新并检查鼠标或键盘操作。逐项调到第一个参数上限及 460ms，在新标签页还原并重置。使用测试页内模拟剪贴板检查复制的源码与链接。脚本还检查 320、390、561、821、1201、1440px 六种宽度，已修正多列卡片里的日历等控件裁切。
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
| 8 | [点赞 · 35](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=35)与[开关 · 26](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=26) | 对照 `like-burst` 和 `jelly-toggle`，仅换外观的先留作参考 | 拉绳灯单独接入，长按连赞待评估 | 部分接入 |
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
