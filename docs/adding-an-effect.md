# 新增动效指南

引入外部作品时，先按[外部动效引入规范](importing-an-effect.md)查重并核对许可。确定新增组件后再按本页接入。

本文档说明如何向 FeelCurve 添加一个新的可交互微交互动效，并确保它通过所有自动化校验。文案写法、术语统一与中英文风格约束见 [文案规范](copywriting.md)。

---

## 1. 需要创建的文件

假设新动效的 slug 为 `my-effect`（小写字母 + 连字符），需要准备以下文件：

### A. 组件与演示（`packages/web/components/effects/`）

1. **`MyEffect.tsx`**：可独立复用的真实组件。
   - 这是用户点开详情页「源码」Tab 时看到的真实文件，同时也是 `spec.sourcePath` 指向的目标。
   - 必须支持 `prefers-reduced-motion` 降级与基本的键盘可访问性。
2. **`MyEffectDemo.tsx`**：供效果库卡片和详情页舞台使用的演示封装。
   - 接收 `{ params, locale, compact?: boolean }`。
   - `compact={true}` 用于首页效果库卡片（建议精简辅助说明文字，保持居中干净）；`compact={false}` 用于详情页完整舞台。
   - 样式请使用舞台语义类（`text-ink`、`text-muted`、`text-faint`、`border-line`、`bg-surface` 等），不要硬编码仅适用于某一种主题的灰黑色。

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

---

## 3. 验证清单

完成后在仓库根目录执行：

```bash
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
```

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

编写规格文案、提示词和 Demo 内文字前，请先核对 [文案规范](copywriting.md)（去 AI 腔、美式英语统一、术语表与双语要求）。

站点使用自托管品牌字体（`IBM Plex Sans SC` 与 `Smiley Sans`），只打包生成子集时从 `packages/web` 源码（`.ts` / `.tsx` / `.js` / `.mjs` / `.css`）收集到的字符。如果新动效的规格文案、Demo 内文字、提示词文案或其它界面文案引入了此前没有出现过的汉字或符号，需要重建字体子集：

```bash
python -m pip install fonttools brotli
python packages/web/scripts/subset-fonts.py
```

否则这些新字符会回退到系统 CJK 字体，与其它页面字形不一致。脚本自动扫描源码，不需要手工维护字符表；提交时带上 `packages/web/app/(site)/fonts/` 下重新生成的 WOFF2 文件。完整说明见 README「字体子集重建」。
