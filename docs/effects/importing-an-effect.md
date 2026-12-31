# FeelCurve 外部动效引入规范

适用于从开源仓库、作者展馆或设计演示中挑选交互。每次以一个交互为单位，批量引入时先列候选，再逐项验收。这里规定如何选、如何用、如何验收。[新增动效指南](adding-an-effect.md)负责文件结构，来源、排期和进度留在各自的计划里。

**最快开始**　复制下方任务卡到对应计划，填入原作链接和想解决的问题。先查[动效注册表](../../packages/web/content/effects/registry.ts)和[候选清单](effect-roadmap.md)，再决定要写哪些代码。中途暂停时填好最后两行，下一次从那里继续。

## 单项任务卡

已有表格能记录相同信息时直接补齐原条目。批次内相同的作者、仓库、版本和许可可以共用一份记录，每项仍需指向具体原作和文件。

```text
名称 / slug / 计划条目：
原作：作者、期数或编号、试玩链接、原文件永久链接、提交 SHA 或版本
用途：用户做什么、看到什么、如何撤销
对照：现有组件或候选、关键差异、选择新增 / 合并 / 仅链接 / 暂缓的理由
许可：对应版本的许可链接、代码与素材分别复用了什么、声明放在哪里
参数：键名、默认值、单位、范围、步进、调节后能看到的变化
验收样例：初始状态 → 操作 → 预期结果，另列边界、取消和键盘操作
状态与证据：日期、阶段、组件或页面、命令与结果、浏览器和设备、未测项
下一步：具体文件、待解决问题和可复现的操作
```

## 1. 决定是否引入

先试玩原作，记下触发、预览、确认和取消的过程。按中文名、英文名、交互机制和标签查重，连同路线图备选池一起看。一个视频中的十种外观可以共享一个组件。

| 判断 | 处理方式 | 到哪里结束 |
| --- | --- | --- |
| 可以复用现有操作和状态，只改颜色、材质、参数或反馈 | 合并为预设或增强原组件 | 沿用 slug，验证旧链接和默认行为，跳过新增登记 |
| 操作方式或用途有明确差异，适合独立试玩和调参 | 新增原生动效 | 优先沿用候选清单的 slug，按下文完成接入 |
| 只需展示参考，或没有足够依据分发原文件 | 仅链接 | 在计划里写自拟简介和原作链接，不托管代码或素材 |
| 来源不明、交互无法确认，或暂时缺少必要条件 | 暂缓 | 写明缺什么、如何复查，继续处理其他候选 |

只有新增并登记为 `live` 的独立组件才增加仓库收录数。预设、待选项和外链不计数。若已在路线图排期，直接更新原条目。

## 2. 固定来源和许可

- 对 GitHub 项目，在具体源文件页面按 `y` 获取含提交 SHA 的永久链接，记录同一提交的许可证。展馆、视频和压缩包可作为补充。只有演示时如实标明未取得源码。
- **只参考交互**时，说明借鉴了哪些行为。自行编写组件、演示素材和提示词，在记录中标注原作者和实现差异。
- **复制或改写代码**时，列出原文件与本地文件，按对应许可核对修改、分发、署名和兼容性。复用 MIT 代码时保留原版权声明、完整许可和免责声明。检查用户单独复制源码或取得下载包后能否看到所需声明。
- 逐项核对字体、图片、音频、第三方库和提示词。不要把一个仓库的许可推及作者整个网站。范围不清的部分改用自有素材、仅链接或暂缓。FeelCurve 自有代码和文字分别遵循 [FeelCurve License 1.0](../../LICENSE) 与 [CC BY 4.0](../../LICENSE-CONTENT-CC-BY-4.0)。

## 3. 先定交互，再接入站点

按[动效设计与验收标准](../design/motion-quality.md)对比原作和 FeelCurve 的默认画面、操作过程与收尾。把要保留的细节和有意调整的部分写进单项任务卡，交付时附操作证据。

阅读[前端说明](../../packages/web/AGENTS.md)、[文案规范](../design/copywriting.md)和[新增动效指南](adding-an-effect.md)。进入编码前先写一个有具体数值的验收样例，明确哪些状态可分享、哪些只在本次操作中保留。

1. 选至少两个调节后能看出差异的参数。数字参数写清单位、范围和步进，默认值在范围内并对齐步进。给临界值两侧和取消操作补测试。
2. 先让卡片和详情页共用同一个可操作组件。演示封装负责语言、示例数据和临时状态。按[组件配色与演示文字](adding-an-effect.md#组件配色与演示文字)适配原作的固定底色，删去与操作和反馈无关的展示文案。按许可保留必要署名。检查触屏滚动、键盘替代操作、失焦、重复输入、减少动态效果和卸载清理。持续动画离屏后暂停。
3. 在 `spec.ts` 和 `prompt.ts` 用同一组参数描述实际行为。验收清单中英文各 7 条，逐条能操作、能判断。源码页指向真实组件，分别说明实现代码和各技术栈提示词的范围。

### 新增组件登记表

以下路径相对 `packages/web/`。可参考[拖动加减组件](../../packages/web/components/effects/DragStepper.tsx)、[演示](../../packages/web/components/effects/DragStepperDemo.tsx)和[规格目录](../../packages/web/content/effects/drag-stepper/)。

- [ ] `components/effects/` 下的组件和 Demo，以及 `content/effects/<slug>/` 下的 `constants.ts`、`spec.ts`、`prompt.ts`、`index.ts` 均已就位。
- [ ] `content/effects/registry.ts` 和 `prompt-modules.ts` 按相同顺序追加，引用同一个 spec 对象。纯数据列表直接导入规格和提示词，避免把 Demo 带进导出脚本。
- [ ] 在 `lib/effect-catalog.ts` 核对实际分组。用中英文和 slug 搜索，更新 `tests/effect-catalog.test.ts` 的分组与总数。
- [ ] 为 `live` 条目在 `content/seo.ts` 的 `effectCopy` 写独立的中英文标题与描述。漏填会导致详情页生成失败。站点地图由 `liveModules` 生成。
- [ ] 检查 `scripts/verify.mjs` 的 `liveSlugs`、仓库根目录的 README 动效目录及路线图数量。首页精选另行维护，新增动效不必加入精选。

## 4. 验证并留证

先确认测试覆盖了新条目。脚本运行成功只能说明其中的断言通过。

| 检查 | 操作与通过条件 |
| --- | --- |
| 参数和提示词 | 用非默认值检查 React、Vue、原生 JS、GSAP、通用模式 × 完整版、精简版、改造版 × 中英文，共 30 种组合。核对数值、单位、验收项和参数链接。改造版分别测试有无现有源码 |
| 测试覆盖 | 纯数值动效可加入 [interactive-effects.test.ts](../../packages/web/tests/interactive-effects.test.ts) 的 `effects`。该循环断言每项为数字，含开关的动效要补布尔值和链接往返用例。另测当前组件独有的行为 |
| 卡片和详情 | 从 `/effects?q=<slug>` 进入 `/effects/<slug>`。卡片内操作不误跳转，详情可直接刷新，源码可复制。中英文、深浅主题和窄屏下检查遮挡与布局变化 |
| 配色与文字 | 按[浏览器检查](adding-an-effect.md#浏览器检查)切换站点与预览主题，触发组件的主要状态。深色下无大片白底，浅色下无大片黑底。中英文演示都只保留展示功能所需的文字 |
| 手势与无障碍 | 检查一次操作只生效一次、松手前停住时不继续漂移、取消后状态正确、键盘可操作、焦点可见、读屏名称与值正确。模拟触屏与手机真机分开记录 |
| 参数链接 | 调整参数，比较演示与提示词。在新标签打开复制的链接，确认调节项还原，临时状态和粘贴的代码未写入网址。重置后恢复默认参数 |
| 浏览器脚本 | 普通交互参考 [verify-interactive.mjs](../../packages/web/scripts/verify-interactive.mjs)，滚动交互参考 [verify-scroll.mjs](../../packages/web/scripts/verify-scroll.mjs)，首批打磨的 5 个新动效参考 [verify-polish.mjs](../../packages/web/scripts/verify-polish.mjs)。为目标 slug 加入可定位的页面和关键操作断言。仅列出 slug 不能验证行为 |

### 可复制的命令

在仓库根目录执行。修改网站中文文案后先运行 `python packages/web/scripts/subset-fonts.py`，检查四个 WOFF2 文件。涉及首页工作台或磁吸按钮 Demo 文案、样式时，按[文案规范](../design/copywriting.md)重录四套演示并确认每套 `loop delta 0.000px`。

```powershell
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
```

涉及 API、复制计数或后台统计时，按[验收说明](../operations/verification.md)生成 Prisma Client 并运行 `npm test --workspace @feelcurve/api`。

已有本地服务时直接使用实际地址。没有服务时在单独的终端启动。

```powershell
npm run dev --workspace @feelcurve/web -- -p 3100
```

在另一个终端运行覆盖本次改动的脚本。下面以普通交互为例，滚动场景换用 `verify-scroll.mjs`。

```powershell
$env:VERIFY_BASE = 'http://127.0.0.1:3100'
node packages/web/scripts/verify-interactive.mjs
```

## 5. 更新进度，方便下次接手

在原计划中填回结果。把本地接入、线上部署、真实项目实测分开记录。未完成真实项目验收时保留「待实测」。失败项写清环境、操作、预期和实际结果，下一次先复现。批次结束时分别汇总新增、合并、仅链接和暂缓的数量。

### 已填示例 · 拖动加减

| 字段 | 记录 |
| --- | --- |
| 来源与许可 | 夏夏的AI灵感，第 38 期第 04 项「拉动加减」。[原始文件](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/38-count-drag.js) · [同版本 MIT 许可](https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/LICENSE)。参考交互，独立实现，未复制原作代码和素材 |
| 选型 | `digit-roller` 展示数字变化。新增 `drag-stepper` 让用户改数量，归入「文字与数字」 |
| 参数 | `distance` 默认 32px，16–64px，步进 4px。`returnMs` 默认 180ms，0–400ms，步进 20ms。`step` 默认 1，范围 1–5，步进 1 |
| 验收 | 从 5 向右拖 31px 松手仍为 5，32px 松手变为 6。越线后拖回或按 Escape 保留原值。用方向键可改数 |
| 证据与下一步 | [试点记录](xiaxia-motion-plan.md#本地检查记录)包含本地浏览器和参数还原结果。手机真机与读屏待测 |

### 下次可直接发给开发助手

> 按 `docs/effects/importing-an-effect.md` 引入【计划条目或原作链接】。先查重和核对许可，沿用已有候选的 slug。完成适配并验证后更新原计划，给出试玩路径、检查结果和未测项。
