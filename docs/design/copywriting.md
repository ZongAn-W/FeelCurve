# 文案规范（Copywriting Guide）

本文档约束 FeelCurve 后续新增与修改的所有中英文文案，覆盖界面 UI、动效规格（`spec.ts`）、提示词模板（`prompt.ts`）、Demo 组件文字、元信息（metadata / OG 图）以及独立静态页（隐私页、404 / 500）。

---

## 1. 核心原则

1. **像前端工程师对同行说话**：直接说清交互怎么触发、参数改了什么、提示词能干什么。不端着、不造黑话、不堆形容词。
2. **写动作和结果，不写方法论和修辞**：优先用具体名词和动词（滑块、像素、时长、文件范围、复制、粘贴），不用空泛概念（工程契约、赋能、沉浸、极致）。
3. **文案必须与产品现状一致**：
   - 首页工作台当前播放的是预录循环视频，不要写「不是视频」这类与事实冲突的句子。
   - 动效未在真实项目完成回归前，不得在列表卡片或页头挂「已验证 / Verified」等误导徽标。
4. **所有面向用户的页面必须中英双语**：包括隐私政策、404、500、登录/注册、Demo 内按钮和提示，禁止硬编码单语中文。

---

## 2. 中文文案规范

### 禁用句式与 AI 腔对照

| 雷区类型 | 禁止写法（反例） | 推荐写法（正例） |
| --- | --- | --- |
| 「不是 X，而是 Y」对仗句 | 不是把效果描写一遍，而是把效果写成一份可执行的工程需求 | 把调好的参数、文件范围和验收项直接写进提示词，AI 照着实现就行 |
| 翻译腔 / 自造概念 | 文件契约 | 文件范围 |
| 抽象技术自嗨 | 与演示同源生成 / 来自同一个参数源 | 随当前参数实时生成 / 参数与演示同步 |
| 内部 QA 术语外露 | 待回归验证 / 已真实回归 | 待实测 / 已实测 |
| 强行装酷 / 伪杂志装饰 | `ZÜRICH / SHANGHAI`、`SIGNAL LOST`、`07 — ACCESS`、`[ 01 / 账号 ]`、`SYSTEM RECOVERY` | 直接写 `FEELCURVE`、`NOT FOUND`、`账号`、`ERROR 500` |
| 文艺化交互按钮 | 拿走这个手感 | 试试磁吸效果 |
| 绕口防御式说明 | 提示词会明确要求 AI 先向你索取组件，而不是把占位文字当成代码 | 提示词会先让 AI 问你要现有组件代码，不会直接瞎写 |

### 标点与语气

- **少用长破折号 `——`**：句中解释或转折优先拆成两句，或改用逗号、冒号、分号。
- **按钮与状态短平快**：控制在 2–6 个字，不加感叹号（如「复制提示词」「重置」「源码可看」）。
- **品牌口号统一**：页脚与静态品牌图使用 `调好动效，复制给 AI。`。首页主标题轮播三组文案，第二行固定「AI 替你」，动词随标题轮换：
  - `挑选一个动效，AI 替你照着提示词实现。`
  - `调好一个动效，AI 替你写进项目。`
  - `连上 FeelCurve MCP，AI 替你挑合适的动效。`
- 首页前三个按钮依次对应「浏览效果库」「打开磁吸按钮」「接入 MCP」。对应标题出现时，动词和按钮一起强调。Issue 和 Star 保持常规样式。启用「减少动态效果」时固定在第一组。
- 首页排版试调页为 `docs/design/hero-layout-playground.html`，用于调整标题位置、字号、字距、行距和轮播状态。

---

## 3. 英文文案规范

### 强制美式拼写（US English）

全站英文 prose（UI、Demo、Spec、Prompt、FAQ、隐私页、错误页）统一使用美式拼写：

| 统一使用（US） | 禁止使用（UK） |
| --- | --- |
| `canceled` / `canceling` | `cancelled` / `cancelling` |
| `color` / `colors` | `colour` / `colours` |
| `center` / `centered` | `centre` / `centred` |
| `neighbor` / `neighboring` | `neighbour` / `neighbouring` |
| `labeled` | `labelled` |
| `traveling` | `travelling` |
| `recognizable` | `recognisable` |
| `toward` | `towards` |

> **豁免边界**：不修改 Web 标准属性名（如 `aria-labelledby`）、第三方库 API，以及已对外暴露的 TypeScript prop 名（如 `HoldToDelete` 的 `messages.cancelled` 键名保持兼容，仅将其默认展示文案改为 `"Canceled"`）。

### 禁用中式直译与 AI 腔

| 问题类型 | 禁止写法（反例） | 推荐写法（正例） |
| --- | --- | --- |
| 中式直译「同源」 | `from one spec` / `one params source` / `single-source prompt` | `share the same spec` / `synced with demo` / `Generated from live parameters` |
| AI 广告腔 | `Tune it live. The prompt updates with you.` | `Adjust the sliders; the prompt updates live.` |
| 非地道搭配 | `Copy tuned link` | `Copy preset link` |
| 晦涩 / 翻译腔标签 | `Acceptance list` / `File contract` | `Verification checklist` / `File scope` |
| 动词及物误用 | `releasing early retreats it` | `releasing early rewinds the ring` |
| 过度文学比喻 | `ink-black aurora light field` | `dark gradient backdrop` |
| 拟人化修辞 | `Brace the layout, then sweep the light` | `Hold the layout in place while the shimmer sweeps across` |
| 工程师内部黑话 | `exercise that branch` | `test the error state` |
| 残缺无主语后缀 | `... reduced motion and 4 more.` | `Requires the AI to self-check 7 items, including layout shift, keyboard access, and reduced motion.` |

### 标点、单位与排版细节

- **控制 em-dash（`—`）**：正文与 UI 说明避免用 `—` 断句，改用句号、逗号、分号或 `and`。仅允许用于 `<title>` / OG 标题分隔（如 `FeelCurve — Tune motion, paste to AI.`）。
- **牛津逗号（Oxford comma）**：三项及以上并列统一保留逗号（`layout shift, keyboard access, and reduced motion`）。
- **数字与单位**：
  - 约数符号紧贴数字：`~673 tokens`（不要拆成 `673 ~tokens`）。
  - 时长与像素紧贴单位：`120ms`、`1.2s`、`12px`（不要写 `1.2 s`）。
  - 货币示例按语言切换：中文用 `¥`，英文用 `$`。
- **拆分为多个 `<span>` 的英文短语**：若相邻 `<span>` 为 `display: inline` 或需兼顾无障碍 `textContent`，前一段末尾必须保留空格（例如 `<span>{zh ? "这个效果" : "Effect "}</span><span>{zh ? "不存在。" : "not found."}</span>`），避免拼成 `Effectnot found.`。

---

## 4. 全站术语表

同一概念在站点文案、动效规格、提示词与 FAQ 中必须使用一致叫法：

| 概念 | 中文 | 英文 | 避免写法 |
| --- | --- | --- | --- |
| 品牌口号 | 调好动效，复制给 AI。 | Tune motion, paste to AI. | 看得上的动效，复制成提示词 / Motion you love, copied as a prompt. |
| 首页轮播标题 | 挑选一个动效，AI 替你照着提示词实现。 / 调好一个动效，AI 替你写进项目。 / 连上 FeelCurve MCP，AI 替你挑合适的动效。 | Pick an effect. Let AI build it from the prompt. / Tune an effect. Let AI add it to your project. / Connect FeelCurve MCP. Let AI find the right effect. | — |
| 首页前三个入口 | 浏览效果库 / 打开磁吸按钮 / 接入 MCP | Browse effects / Open Magnetic Button / Connect MCP | — |
| 通用技术栈 | 通用（自动适配） | Universal (auto-detect) | — |
| 提示词变体 | 完整版 / 精简版 / 改造版 | Full / Compact / Retrofit | — |
| 文件改动边界 | 文件范围 | File scope | 文件契约 / File contract |
| AI 自检列表 | 验收清单 | Verification checklist | Acceptance list |
| 带参分享链接 | 复制参数链接 | Copy preset link | Copy tuned link |
| 真实项目验证状态 | 待实测 / 已实测 | Untested / Tested | 待回归验证 / verification pending |
| 列表页源码徽标 | 源码可看 | Source included | 已验证 / Verified（未全部实测前） |
| 参数联动提示 | 参数与演示同步 | synced with demo | 提示词与演示同源 / single-source prompt |
| 试玩触发提示 | 试试磁吸效果 | Try magnetic pull | 拿走这个手感 / Take this feel |

---

## 5. 按文件类型的写法要求

### 5.1 界面字典与站点组件

- 公共文案集中在 `packages/web/lib/i18n.ts`；新增或修改文案时同步检查首页与详情页组件（`packages/web/components/site/`、`components/detail/`），不要只改一个页面。
- 复用同一含义的状态词时优先引用 `i18n.ts`，避免各组件硬编码出不同译法。

### 5.2 独立路由与错误页

- `privacy`、`not-found` 等位于 `<Providers>` 内的页面：抽离 `"use client"` 视图组件，用 `useLocale()` 响应切换。
- `app/global-not-found.tsx` 与 `app/global-error.tsx` 渲染在 `<Providers>` 之外（含自身 `<html>`）：通过客户端组件读取 `localStorage.getItem(LOCALE_STORAGE_KEY)` 同步语言，并在 `<html>` 上标注 `suppressHydrationWarning`。

### 5.3 动效规格（`spec.ts`）与提示词（`prompt.ts`）

- **`tagline`**：一句话讲清「触发动作 + 视觉结果」，不写形容词堆砌。
- **`description`**：讲清适用场景和核心机制，不复述 `tagline`。
- **`checklist`**：中英文严格各 **7 条**（单测强制断言），每条必须是可客观核查的条件（数值边界、键盘/读屏、`prefers-reduced-motion`、无布局抖动、状态取消/清理等）。
- **`verified.note`**：未做真实项目回归时统一使用：
  - 中文：`演示和提示词共用参数；尚未在真实 Cursor / Claude Code 项目里跑过验收。`
  - 英文：`Demo and prompt share the same parameters; not yet tested in a real Cursor or Claude Code project.`
- **`prompt.ts`**：给 AI 看的工程需求，优先清晰、无歧义，明确给出公式、数值、状态机、ARIA 属性、文件范围和降级条件；减少修辞性描述。

### 5.4 Demo 展示组件（`components/effects/*Demo.tsx`）

- Demo 内的按钮、标签、数字、提示文案按中英文各自的使用习惯写自然短语，不做逐字直译。
- 卡片和详情页演示都只保留帮助用户操作、辨认状态或看懂结果的文字。卡片里省去重复的组件名、分类标签、装饰性小标题和操作教程。手势难以发现时，可留一句短提示，如「向右拖动」。
- 例如音量滑块保留「音量 50%」，删去「拖动下方滑块即可调节音量」。保存按钮可依次显示「保存」「保存中」「已保存」，无需在下方再写一遍结果。文字动效本身需要的示例句可以保留。
- 精简可见文字时，保留必要的单位、风险提示和出错后的处理办法。纯图标按钮仍要有中英文可访问名称，状态变化仍要让读屏用户感知。

---

## 6. 修改或新增文案后的必做流程

### 6.1 联动资源更新

1. **新增/修改任意中文文案 → 重建字体子集**
   站点自托管的 `IBM Plex Sans SC` 与 `Smiley Sans` 按源码字符裁剪，引入新汉字或新符号后必须重建，否则会回退到系统字体：
   ```bash
   python packages/web/scripts/subset-fonts.py
   ```
   提交 `packages/web/app/(site)/fonts/*.woff2`。

2. **改动首页工作台录制画面或磁吸按钮 Demo → 重录 4 套演示视频**
   录制脚本只截取首页工作台。改动 `HeroWorkbench`、`MagneticButtonDemo` 或 `magnetic-button` 提示词摘要时，启动本地服务后执行：
   ```bash
   # Windows PowerShell（按实际端口设置 DEMO_BASE）
   $env:DEMO_BASE="http://127.0.0.1:3000"
   npm run record:hero-demo --workspace @feelcurve/web
   ```
   确认输出日志 4 套素材均为 `loop delta 0.000px`，并提交 `packages/web/public/demos/` 下的 `.mp4` 与 `.webp`。只改首页标题、按钮文字、标题背景或标题动画时不需要重录。

3. **如需更新静态导出的提示词文件**：
   ```bash
   npm run export:prompts --workspace @feelcurve/web
   ```

### 6.2 自动化校验与自检清单

提交前按顺序执行（`npm test` 已内置 `packages/web/tests/copywriting.test.ts` 门禁，会自动校验 `i18n.ts`、全部动效 `spec.ts` / 英文 `prompt.ts`、界面禁用词/长破折号以及隐私页/404/500 双语实现）：

```bash
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
```

如需定位单测之外的代码注释或全仓残留，可辅以正则扫描（Windows PowerShell）：

```powershell
# 1. 扫描英式拼写（忽略 aria-labelledby、代码注释与兼容 prop/状态名）
Select-String -Path (Get-ChildItem packages/web/lib, packages/web/components, packages/web/content, packages/web/app -Include *.ts,*.tsx -Recurse) `
  -Pattern '\b(cancelled|cancelling|colour|colours|centre|centred|neighbour|neighbours|neighbouring|labelled|travelling|recognisable|towards)\b'

# 2. 扫描全站禁用黑话与中式直译
Select-String -Path (Get-ChildItem packages/web/lib, packages/web/components, packages/web/content, packages/web/app -Include *.ts,*.tsx -Recurse) `
  -Pattern '不是.+而是|文件契约|同源生成|参数源|待回归验证|已真实回归|ZÜRICH|SIGNAL LOST|from one spec|one params source|tuned link'

# 3. 扫描界面文案中的长破折号（UI 与独立页面）
Select-String -Path (Get-ChildItem packages/web/lib, packages/web/components, packages/web/app -Include *.ts,*.tsx -Recurse) `
  -Pattern '——'
```

最后在浏览器中分别切换 **中文 / English** 抽查改动页面（含首页、目标动效详情页、`/privacy` 及任意不存在路径的 404 页），确认无单语残留、无断词缺空格、无中英混排错位。
