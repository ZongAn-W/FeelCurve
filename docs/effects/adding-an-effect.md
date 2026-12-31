# 新增动效指南

设计前先读[动效设计与验收标准](../design/motion-quality.md)，选好同类参照，确定默认画面、关键动作和完成状态。优化已有动效也按同一标准验收。

引入外部作品时，先按[外部动效引入规范](importing-an-effect.md)查重并核对许可。确定新增组件后再按本页接入。

本文档说明如何向 FeelCurve 添加一个新的可交互微交互动效，并确保它通过所有自动化校验。文案写法、术语统一与中英文风格约束见 [文案规范](../design/copywriting.md)。

---

## 1. 需要创建的文件

假设新动效的 slug 为 `my-effect`（小写字母 + 连字符），需要准备以下文件：

### A. 组件与演示（`packages/web/components/effects/`）

1. **`MyEffect.tsx`**：可独立复用的真实组件。
   - 这是用户点开详情页「源码」Tab 时看到的真实文件，同时也是 `spec.sourcePath` 指向的目标。
   - 必须支持 `prefers-reduced-motion` 降级与基本的键盘可访问性。
2. **`MyEffectDemo.tsx`**：供效果库卡片和详情页舞台使用的演示封装。
   - 接收 `params`、`locale` 和可选的 `compact`。首页精选、效果库和收藏页使用 `compact={true}`，详情页默认使用完整演示。其他可选参数见 [EffectModule](../../packages/web/content/effects/types.ts)。

#### 组件配色与演示文字

**组件内部跟随预览主题。** 深色模式下不要出现大面积白色或近白色，浅色模式下不要出现大面积黑色或近黑色。把卡片放回效果库看一整排，如果最抢眼的是一整块反色面板，就要调整。重点检查组件里的底板、列表行、骨架屏、弹窗和通知，不能只换外层背景。图标、高光、状态点等小面积细节可以保留对比色。

**组件主体要和外层背景拉开明度差。** 浅色模式下，浅灰背景上的按钮和面板优先用纯白色（`#FFFFFF`）。深色模式下，选用与背景明度明显不同的深色面板。先看静止状态，用户无需悬停或等待动画就能辨认主体轮廓。面板内部保留必要的层次，例如白色骨架屏上用浅灰占位条，让扫光清晰可见。

- 卡片跟随站点主题。详情页默认跟随站点，手动切换预览主题时只改变当前舞台。以所在的 `.demoStage[data-stage-theme]` 为准，避免组件自行读取全站主题或系统偏好。
- 优先用 `bg-surface`、`bg-surface-2`、`text-ink`、`text-muted` 和 `border-line`。已有深色样式可用 `stage-light:` 补齐浅色样式。内联样式可写成 `background: "var(--demo-panel, #12151a)"`，在浅色舞台使用浅色面板，保留原有深色值作为回退。变量见 [globals.css](../../packages/web/app/%28site%29/globals.css)。
- 需要用代码选择配色时，Demo 接收 `stageTheme?: "light" | "dark"`，并响应后续切换。主题切换类演示可让用户主动切到另一种配色，操作只作用于演示本身。

**只留展示功能所需的字。** 逐句试删，删掉后仍能看懂如何操作、当前值和操作结果，就从组件里去掉。卡片不重复动效名称或调参入口，详情页把原理和参数解释放在舞台外。示例与无障碍要求见[文案规范第 5.4 节](../design/copywriting.md)。

### B. 规格与提示词（`packages/web/content/effects/my-effect/`）

参考现有目录（如 `packages/web/content/effects/magnetic-button/`），建立 4 个文件：

1. **`constants.ts`**：集中定义默认参数、物理常量或文案常量，供组件和 `spec.ts` 共用。
2. **`spec.ts`**：导出 `EffectSpec`，需包含：
   - `slug`、`status`（`"live"` 或 `"building"`）、`category`（`pointer` / `scroll` / `text` / `layout`）、`sourcePath`（`components/effects/MyEffect.tsx`）。
   - 完整的中英文 `name`、`tagline`、`description`，至少 3 个 `tags`。
   - `params`（至少 2 个参数；数值参数需满足 `min < max`、`step > 0` 且 `default` 落在步进网格上）。
   - `stacks`（覆盖 `react`、`vanilla`、`gsap`、`vue` 四个栈的文件列表、依赖与实现要点）。
   - `checklist`（中英文各 **7 条** 验收自检项，单测会严格校验条数）。
3. **`prompt.ts`**：导出 `buildMyEffectPrompt(request)`，基于 `packages/web/content/effects/shared/prompt.ts` 拼装完整版（`full`）、精简版（`compact`）、改造版（`retrofit`）以及通用栈（`auto`）的中英文提示词。
4. **`index.ts`**：组合 `spec`、`Demo` 与 `buildPrompt`，导出 `EffectModule`。`prompt-modules.ts` 直接从 `spec.ts` 和 `prompt.ts` 导入纯数据，避免加载演示组件。

---

## 2. 注册到索引与分类

1. **`packages/web/content/effects/registry.ts`**：将新模块加入 `effectModules`。
2. **`packages/web/content/effects/prompt-modules.ts`**：在**相同位置**将对应的纯数据模块加入 `promptModules`（两份列表顺序不一致会在导入期直接抛错）。
3. **`packages/web/lib/effect-catalog.ts`**：确认分类和标签能将动效归入按钮与开关、文字与数字、内容与反馈、卡片与布局或滚动动效。同步更新 `tests/effect-catalog.test.ts` 的分组和总数。
4. **`packages/web/content/seo.ts`**：在 `effectCopy` 中按 slug 补齐中英文标题和描述。缺少这一项会导致详情页生成失败，`tests/seo.test.ts` 会检查所有已发布动效。
5. **固定档案号与自动文档**　在[动效评级](effect-product-review.md)补一行，使用下一个固定档案号并链接到新动效的 `spec.ts`。按[评级维护说明](effect-management.md#调整评级)填写六项评分、典型场景和双语评语。运行 `npm run docs:effects --workspace @feelcurve/web` 更新分数、等级、离线版数据、[动效索引](effect-index.md)、README 分类列表和验收范围号。

---

### 手感预设与详情页指南

- 在 `content/effects/presets.ts` 按 slug 添加左右两档的稳定英文 id、双语名称和覆盖值。中间档复用规格默认值。只填真实参数，检查步进，保留确认时长等重要业务边界。试玩时用同一操作比较三档，再检查微调、重置和分享。
- 在 `content/effects/guides.ts` 填写五个具体场景、一项限制、一个数值参数键与调节建议、2–4 条接入说明和 2–3 个不同的已上线推荐目标。中英文共用参数键和目标。第一条场景会作为目录摘要，请保持简短。
- 同步维护 `search-terms.ts` 的中英文别名、常见用途词和动效意图词。名称、标签、描述和全部场景会进入公开目录与 MCP 搜索，场景文案不替代 `description` 或 `tags`。重新构建即可更新 [公开目录](https://feelcurve.com/catalog.json)，无需另写 JSON。目录提供完整预设、推荐顺序、浏览分组和检索信息，单项规格继续提供文件范围、依赖和验收清单。可运行 `curl http://127.0.0.1:3000/catalog.json` 查看本地结果。检查步骤见[架构文档](../architecture/architecture.md)。

## 3. 验证清单

### 浏览器检查

以下检查用于页面验收，`spec.ts` 的验收清单仍为中英文各 7 条。

- [ ] 按[五项通过条件](../design/motion-quality.md#五项通过条件)逐项对照，留下默认画面、动作中途和完成时的证据，检查取消和连续操作。
- [ ] 在效果库和详情页依次切换浅色、深色、浅色，无需刷新。组件内外配色同步变化，两个主题都没有突兀的反色大面板。单独切换详情页预览时，站点主题保持不变。
- [ ] 鼠标移出卡片，在两种主题下确认主体轮廓与外层背景能清楚区分，内部控件和状态提示依然可见。
- [ ] 在两种主题下实际操作组件，检查适用的悬停、键盘焦点、选中、加载、成功和错误状态。文字、图标和状态变化清晰可辨，弹出的内容和阴影也与当前主题协调。
- [ ] 在中英文卡片和详情页检查必要文字。操作、数值、单位和结果清楚，窄屏下不遮挡主体，没有重复标题、装饰性小标题或整段说明。

### 自动化检查

完成后在仓库根目录执行：

```bash
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
```

如果改动涉及 API、复制计数或后台统计，先执行 `npm run prisma:generate --workspace @feelcurve/api`，再运行 `npm test --workspace @feelcurve/api`。需要浏览器验收时按[验收说明](../operations/verification.md)启动本地生产构建并运行对应脚本。

单元测试会自动检查以下约束：

- 中英文规格字段完整、slug 唯一、`sourcePath` 指向真实存在的组件文件；
- 所有参数默认值在 `[min, max]` 范围且对齐 `step` 网格；
- 所有 4 种技术栈 + 通用模式 × 3 种变体 × 中英文均能生成合法提示词，无未解析模板或 `undefined`；
- 改造版在未粘贴源码时明确要求 AI 先索取组件，粘贴源码后原样保留代码围栏；
- `registry.ts` 与 `prompt-modules.ts` 顺序和 spec 引用完全一致。

如需导出最新静态提示词文件，可执行：

```bash
npm run export:prompts --workspace @feelcurve/web
```

### 新增文案与字体子集

编写规格文案、提示词和 Demo 内文字前，请先核对 [文案规范](../design/copywriting.md)（去 AI 腔、美式英语统一、术语表与双语要求）。

站点使用自托管品牌字体（`IBM Plex Sans SC` 与 `Smiley Sans`），只打包生成子集时从 `packages/web` 源码（`.ts` / `.tsx` / `.js` / `.mjs` / `.css`）收集到的字符。如果新动效的规格文案、Demo 内文字、提示词文案或其它界面文案引入了此前没有出现过的汉字或符号，需要重建字体子集：

```bash
python -m pip install fonttools brotli
python packages/web/scripts/subset-fonts.py
```

否则这些新字符会回退到系统 CJK 字体，与其它页面字形不一致。脚本自动扫描源码，不需要手工维护字符表；提交时带上 `packages/web/app/(site)/fonts/` 下重新生成的 WOFF2 文件。完整说明见 README「字体子集重建」。
