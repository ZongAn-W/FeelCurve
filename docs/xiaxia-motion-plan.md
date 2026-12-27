# FeelCurve 开源动效引入计划 · 夏夏的 AI 灵感

每项按[外部动效引入规范](importing-an-effect.md)执行。把任务卡填在本计划里，候选表和续做记录只在这里更新。

**第二批 · 已完成本地接入。** 本批新增 4 个独立动效，合并 1 个导航预设，仅链接 0 项，暂缓 0 项。效果库由 26 项增至 30 项，尚未部署。

**下次从这里开始**　先用手机和读屏软件复测两批交互。下一项是第 38 期「伸缩胶囊」，先对照 `drag-stepper` 评估折叠模式，检查数量归零时焦点能否留在加号按钮上。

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
- FeelCurve 自有代码沿用 [AGPL-3.0](../LICENSE)，自写提示词和文档沿用 [CC BY 4.0](../LICENSE-CONTENT-CC-BY-4.0)。按实际行为重写提示词。第三方素材单独核对，许可不明时只链接原作。
- [个人站](https://xiaxialab.com/)的 4,818 组组件不默认纳入。截图中的「10 种选色 UI」当时未在公开仓库找到对应版本，暂缓收录。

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

## 后续候选与进度

前面讨论的 20 个是首轮筛选的参考规模，后续按需补充候选。实际新增数量取决于去重和试用结果。以下顺序不改变原路线图的批次。

| 顺序 | 参考主题 | 建议处理 | 最值得验证的细节 | 进度 |
| --- | --- | --- | --- | --- |
| 1 | [拉动加减 · 38](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/main/notes/note-38.md) | 新增 `drag-stepper` | 越过阈值后仍可撤回 | 已接入，待真机检查 |
| 2 | [弹性滑块 · 33](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=33) | 沿用[第七批](effect-roadmap.md#batch-7)的 `elastic-slider` | 轨道可拉伸，数值不越界 | 已接入，待真机检查 |
| 3 | [下拉刷新 · 36](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=36) | 备选转入 `pull-to-refresh` | 仅在列表顶部接管下拉，刷新中不能重复触发 | 已接入，待真机检查 |
| 4 | [墨滴相连 · 37](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/main/notes/note-37.md) | 合并到 `nav-indicator?ink=1` | 快速切换时指示器跟上最后一次选择 | 已合并，待真机检查 |
| 5 | [磁吸旋钮 · 34](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=34) | 新增 `magnetic-knob` | 指针跨过角度分界时不跳值，方向键可逐档调节 | 已接入，待真机检查 |
| 6 | [双环区间 · 33](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=33) | 备选转入 `range-slider` | 双手柄分别可聚焦，最小间距始终有效 | 已接入，待真机检查 |
| 7 | [伸缩胶囊 · 38](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=38) | 先试计数器的折叠模式 | 数量归零收起时，键盘焦点仍有落点 | 待选 |
| 8 | [点赞 · 35](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=35)与[开关 · 26](https://xiaxia-motion.github.io/xiaxia-motion-library/#note=26) | 对照 `like-burst` 和 `jelly-toggle`，仅换外观的先留作参考 | 找到新操作或新反馈后再安排 | 暂缓 |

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
