# 架构与核心机制

本文档说明 FeelCurve 的整体模块划分、参数与提示词的数据流、双主题与动效舞台隔离策略，以及前后端在生产环境下的协作方式。页面访问、网页复制、MCP 和后台报表的完整链路见[数据流与统计链路](data-flow.md)。

---

## 1. Monorepo 分层

项目拆分为两个独立 workspace：

- **`@feelcurve/web`（Next.js 16 App Router）**：动效展示与提示词工作台。官方页面按 slug 使用提交内的源码快照，预览、调参、复制和下载都在浏览器本地完成。目录、MCP 与只读规格接口通过 `serverModules()` 读取 API 提供的公开目录快照，60 秒内复用；API 不可用或未配置时回退到构建内的官方实现。Next.js 也提供按参数读取 Markdown 和 JSON 的只读接口。
- **`@feelcurve/api`（NestJS 11 + Prisma 6 + SQLite）**：账号与数据服务，负责邮箱注册/登录、GitHub OAuth、`fc_session` 会话、改密码与令牌版本、收藏和点赞、网页复制与 MCP 提示词计数、第一方访问统计、管理员报表和 CSV 导出。接口见 [HTTP 参考](../backend/api.md)，后台口径见[管理员与统计](../admin/admin.md)。

### 生产环境路由分流

线上由 Nginx 统一接入 HTTPS（`https://feelcurve.com`）并按路径分流：

```text
https://feelcurve.com/api/auth/*        ──▶  127.0.0.1:3001 (NestJS: feelcurve-api)
https://feelcurve.com/api/effects/*     ──▶  127.0.0.1:3001 (收藏、点赞、使用次数)
https://feelcurve.com/api/admin/*       ──▶  127.0.0.1:3001 (管理员校验)
https://feelcurve.com/api/analytics/*   ──▶  127.0.0.1:3001 (第一方页面与停留事件)
https://feelcurve.com/api/internal/*    ──▶  仅本机 API，公网不转发
https://feelcurve.com/api/health        ──▶  127.0.0.1:3000 (Next.js: feelcurve-web)
https://feelcurve.com/mcp               ──▶  127.0.0.1:3000 (Next.js Route Handler)
https://feelcurve.com/*                 ──▶  127.0.0.1:3000 (Next.js: feelcurve-web)
```

保持同源后，`SameSite=Lax` 的 `httpOnly` 会话 Cookie 可以在前后端间直接传递，无需跨站 Cookie 配置。Nginx 为 API 转发覆盖 `X-Real-IP`，后台地区和每 IP 限流只信任该字段。`/api/internal/*` 供 Web 服务端向同机 API 上报 MCP 获取与调用事件，公网不暴露；页面访问和停留由浏览器发往公开的 `/api/analytics/*`。实际配置步骤见[部署手册](../../deploy/README.md#路由分流)。

### MCP 与只读资源

`/mcp` 是无状态 Streamable HTTP 入口，解析服务器在 `packages/web/lib/mcp/`，工具定义在 `server.ts`、`schemas.ts` 和 `tools.ts`。它通过 `serverModules()` 读取与站点相同的动效规格和提示词，不要求登录；目录快照来自 API 的 `/api/effects/catalog` 并缓存 60 秒，API 不可用时回退到构建内的官方实现，Web 不直接访问 SQLite。只有配置了 `FEELCURVE_USAGE_PORT` 时，调用事件才经 `/api/internal/mcp-events`、成功获取才经 `/api/internal/mcp-usage` 异步计入 API。首次接入页为 `/mcp/setup`，给助手看的安装说明是 `/mcp.md` 和 `/mcp.md?lang=en`。完整协议与隐私边界见 [MCP 协议参考](../mcp/mcp-protocol.md)。

`/catalog.json`、`/effects/<slug>/spec.json` 和 `/effects/<slug>/prompt.md` 都是 Next.js Route Handler，同 MCP 一样从 `serverModules()` 取当前公开目录。参数由查询串还原，规格和提示词响应设置 `no-store` 和 `noindex`；目录响应使用 `max-age=0, must-revalidate`，以便及时反映发布和后台修改。

---

## 2. 单一参数源（Single Source of Truth）

每个动效都围绕同一份 `EffectSpec`（`packages/web/content/effects/types.ts`）驱动三个输出：

```text
EffectSpec + 当前 Params
  ├──▶ Demo 组件实时渲染（components/effects/*Demo.tsx）
  ├──▶ 提示词生成器（content/effects/<slug>/prompt.ts）
  └──▶ URL 查询参数序列化（lib/effect-url.ts，用于分享带参链接）
```

- **默认参数与校验**：`defaultParams(spec)` 生成初始值，`normalizeParams(spec, raw)` 按 `min` / `max` / `step` 夹紧并吸附到合法步进，防止分享链接里传入非法值。
- **源码标签页直读真实文件**：`lib/effect-source.ts` 在服务端构建/渲染时按 `spec.sourcePath` 读取真实的组件 `.tsx` 文件（含路径穿越校验），展示在详情页的「源码」Tab 中，避免示例代码和运行组件脱节。
- **改造版源码隐私隔离**：在 `retrofit`（改造版）模式下，用户粘贴的现有组件源码仅保存在当前页面 React 状态内存中，绝不写入 URL、`localStorage` 或批量导出文件。

---

### 当前配置导出和 AI 读取

详情页仍以官方源码的静态页面为主。浏览器下载和只读 GET 接口共用 `lib/effect-export.ts`。读取链接指向 Markdown，同一查询也可以读取 JSON。两个接口只提供当前已发布的动效，按 `lib/effect-url.ts` 还原参数，返回 UTF-8 正文，并设置 `no-store` 和 `noindex`。

- `/effects/magnetic-button/prompt.md?pull=32&stack=vue&variant=full&lang=en`
- `/effects/magnetic-button/spec.json?pull=32&stack=vue&variant=full&lang=en`

JSON 的 `schemaVersion` 为 1。`fileScope.mode` 为 `create` 时，`files` 列出目标技术栈允许创建的文件。通用模式用 `auto` 表示需要先查看项目。改造版优先使用 `existing`，只允许修改用户提供的组件。后两种情况的文件列表为空。通用技术栈不预设依赖。公开提示词只使用规格参数、技术栈、版本和语言，改造版会先向用户索取组件。只有页面内主动复制的改造版提示词会附带粘贴的源码。

### 演示源码和搜索

前端构建前，`scripts/generate-source-manifest.ts` 用 TypeScript 分析演示组件编译后的导入，并把直接引用、间接引用、npm 包和样式配置写入 `content/effects/source-dependencies.json`。开发时调整组件导入后可运行 `npm run prebuild --workspace @feelcurve/web` 更新清单。单测会重新分析并检查清单。浏览器只收到当前动效的依赖说明。演示文件始终使用 React，JSON 的 `dependencies` 则描述提示词目标技术栈。

`content/effects/search-terms.ts` 按 slug 收录中英文别名、常见用途词和动效意图词，`content/effects/guides.ts` 提供每个动效的完整双语使用场景。两个搜索入口都通过 `lib/effect-catalog.ts` 匹配所有关键词，检索范围包含名称、标签、描述、用途词、动效意图词和全部使用场景；同时命中标签或描述的结果排在仅命中场景的结果之前。使用场景只作灵感示例，不用来判定是否适用；没有字面对应场景时，可按描述、标签和动效机制选择。MCP 搜索结果同时返回 description、tags 和完整场景列表，`get_effect` 也会返回 description、tags 和全部场景。分类仍然只使用规格中的 category 和 tags。

---

## 3. 双注册表与导入期一致性校验

提示词导出脚本（`scripts/export-prompts.ts`）和单测在纯 Node 环境下运行，不能直接导入包含客户端 React/Motion 依赖的 Demo 组件，因此动效注册表拆为两份：

- `packages/web/content/effects/registry.ts`：完整模块（`spec + Demo + buildPrompt`），供前端页面使用。
- `packages/web/content/effects/prompt-modules.ts`：纯数据与提示词模块（`spec + buildPrompt`），供 CLI 导出与单元测试使用。

两份列表在 `registry.ts` 导入时即调用 `assertEffectRegistries()` 校验顺序和对象引用是否完全一致，并在 `tests/registry.test.ts` 与 `tests/effect-library.test.ts` 中做全量回归。

---

## 4. 双主题站点与动效舞台隔离

站点全局样式位于 `packages/web/app/(site)/globals.css`：

- **站点双主题**：通过 `<html data-theme="light | dark">` 切换全站语义 CSS 变量（`--bg`、`--surface`、`--ink`、`--border`、`--primary`、`--accent` 等）。`layout.tsx` 注入了一段极简同步初始化脚本读取 `localStorage["fc-theme"]`（缺省或无效时回退 `dark`），在首帧绘制前设置 `data-theme`，避免的是 CSS 主题配色的首屏闪烁。它不会初始化 React 状态：`Providers` 首次客户端渲染固定以 `theme="light"`、`locale="zh"` 启动，挂载后才从存储同步，因此依赖主题/语言的 DOM（如首页视频素材）在水合前仍按 `light + zh` 输出，详见下文「首页演示视频」。
- **动效舞台（`.demoStage`）** 用 `data-stage-theme` 指定当前预览主题。`EffectCard` 跟随站点主题，`EffectView` 默认跟随站点，也允许单独切换预览。组件通过舞台语义色、`stage-light:` 或 Demo 的 `stageTheme` 适配内部面板、文字、边框和阴影。具体做法见[组件配色与演示文字](../effects/adding-an-effect.md#组件配色与演示文字)。
- **自托管品牌字体**：站点使用的 `IBM Plex Sans SC`（400 / 500 / 600）与 `Smiley Sans`（400 italic，得意黑）只打包实际用到的字形，WOFF2 子集与 OFL 许可位于 `packages/web/app/(site)/fonts/`，由同目录的 `fonts.css` 引入。`packages/web/scripts/subset-fonts.py` 扫描 `packages/web` 源码（跳过 `node_modules`、`.next`、`scripts`、`tests`）收集字符，再从 `node_modules/@fontsource` 源字体生成子集。新增中文文案或动效文字引入新字符后需要重新运行脚本，否则缺失字形会回退到系统 CJK 字体；完整命令见 README「字体子集重建」。

### 首页演示视频

首页正常渲染并完成水合后，`HomeHero` 中的工作台是一段静态演示视频：按 `theme × locale` 选择 `public/demos/hero-demo-<theme>-<locale>.mp4` 与对应的 `hero-demo-<theme>-<locale>-poster.webp`。`<video>` 设为 `muted / autoPlay / loop / playsInline`（`preload="metadata"`），外层 `<Link>` 整卡跳转到 `/effects/magnetic-button` 并用 `aria-label` 提供可访问名称；仅面向 PC 视口设计，不单独做移动端布局。

**素材切换时机（已知限制）**：服务端渲染和首次客户端渲染时，`HomeHero` 从 `Providers` 读到的初始状态始终是 `light` + `zh`，因此输出到 HTML 里的 `<video>`、`<source>` 与 `poster` 总是 `hero-demo-light-zh.*`。水合后挂载的 `useEffect` 才读取实际主题与语言并触发重新渲染，用新的 `key` 切换为对应变体，再加载并开始播放。因此深色或英文访客在 JS 完成水合前会先看到浅色中文海报或视频：热缓存下窗口约数百毫秒（线上实测约 0.77 秒切换素材、约 1.4 秒开始播放），冷缓存或慢网络会按 JS 下载时间放大。`layout.tsx` 的主题初始化脚本只设置 `data-theme` 供 CSS 使用，不会提前改变视频源。若要彻底消除这段素材不匹配，需要在 JS 水合前同步修正视频素材（例如早期内联脚本或纯 CSS 选片）；在修复前应将其视为已知首屏限制，而不是由主题初始化脚本已经解决。

原本可交互的工作台抽到 `components/site/HeroWorkbench.tsx`，只在 `/?hero-record=1` 时渲染。`scripts/record-hero-demo.mjs` 通过 `puppeteer-core` 驱动真实鼠标事件操作该工作台：进入磁场→默认参数磁吸→把 `pull` 从 12 拖到 28→把 `stiffness` 从 260 拖到 520→强磁吸→两项参数依次复位→模糊焦点并隐藏录制用假光标→等待弹簧稳定。每次拖动后脚本校验 `input.value` 与提示词数字同步；录制结束时校验按钮几何回到初始位置（首尾可无缝循环）。CDP screencast 按 1440×1000 CSS 像素捕获，裁剪卡片内部 1278×434，由 ffmpeg 编码为 60fps H.264 MP4 并导出 WebP 海报。

工作台卡片（含录制态）不使用可见的组件分隔线，而是用底色层级分区：浅色主题是白卡片叠加浅灰蓝控件底；暗色主题从页面近黑逐级抬到炭灰——左侧工作区为第一层，舞台画布、滑杆容器及右侧顶栏/底栏为更亮的独立底色块。原 1px 边框位置保留为透明占位，视觉上无描边，同时保持 1278×434 的录制裁剪几何不变。

修改 `HeroWorkbench` 文案、主题变量、`HomeHero.module.css` 的工作台外观/底色、磁吸效果参数或演示节奏后，需要运行 `npm run record:hero-demo --workspace @feelcurve/web` 重新生成四份视频和海报（详见根目录 README）。

### 顶栏主题揭示

顶栏的明暗主题按钮直接复用 `components/effects/ThemeReveal.tsx`，而不是另写一份揭示逻辑：`ThemeReveal` 新增可选的 `bare`（去掉演示用的胶囊样式）、`ariaLabel`、`title` 与 `children`（自定义触发内容）属性，默认不传时仍是 `/effects/theme-reveal` 里的演示按钮。`TopBar` 传入 `bare`、原图标按钮的 `className`、`storageKey={THEME_STORAGE_KEY}`（`fc-theme`）与 `onThemeChange={setTheme}`，沿用 Provider 的主题状态；点击后新主题从指针位置以 350ms `ease-out` 的 `clip-path: circle()` 扩散，键盘触发时从按钮中心开始。没有 View Transitions API 时使用 120ms 透明度降级，`prefers-reduced-motion` 下直接切换。揭示期间 Chromium 会把指针命中交给顶层快照，因此 350ms 内的第二次物理鼠标点击不会落到按钮；组件仍保留 `pendingThemeRef` 与 `skipTransition()` 守卫，处理能被送达的快速激活（键盘或程序化触发）。

### 调参页底色分层

`/effects/[slug]` 调参页（`components/detail/*`）沿用与首页工作台一致的“底色代替边框”规则：页面 chrome 不显示可见描边，原 1px 边框位置保留为透明占位，避免布局跳动；只有舞台内 Demo 自身的样式、滑块圆点/轨道等原生控件造型，以及实心主操作按钮保留。

- **`EffectView.module.css`**：顶部工具栏（技术栈下拉、完整/精简/改造分段、状态标签、舞台深浅切换、文档折叠）全部无可见边框。暗色主题按页面 `#070707` → 面板 `#131316` / 提示词主体 `#141417` → 预览卡 `#18181c` → 舞台画布 `#222228`（点阵与顶部高光同首页）逐级提亮；展开的文档正文为 `#18181c`，内部规格项、指南卡与读数块为 `#222228`。舞台画布的新底色只在页面深色且舞台为深色时生效，舞台切到浅色仍使用 `.demoStage[data-stage-theme="light"]` 的浅灰点阵。浅色主题为白色面板，文档正文为 `#eef2f7`，规格项/指南卡为白色块。
- **`ParamControls.module.css`**：参数面板为 `#131316`（亮色白底）；滑块组、布尔开关组与手感曲线折叠统一放在圆角填充色带中（亮色 `#eef2f7`，暗色 `#1b1b20`），曲线读数块为 `#24242a`（亮色白色）。重置/复制带参链接改用中性填充色，激活的布尔开关与分段按钮统一为 `--primary` 填充 + `--primary-fg` 文字，不再使用绿色描边或蓝字。
- **`PromptPanel.module.css`**：提示词/源码面板去掉外框与内部横向分隔线，暗色主体 `#141417`，顶栏/底栏 `#202025`，正文代码块 `#1b1b20`，行内代码 `#28282e`；改造版输入区、源码路径与底部说明条同样用填充色块区分。亮色面板为白底，顶栏/底栏与代码块为 `#eef2f7`。`.prompt-inline-code` 的全局 1px 边框在面板内被透明覆盖。
- **`SpringCurve.tsx`**：统计读数框移除 Tailwind `border` 类，仅保留圆角与底色。

以上外观调整不改变首页视频内容；若再修改首页工作台的底色/文案，仍需重录四套演示视频。

---

## 5. 可观测性与健康检查

- **健康检查**：`GET /api/health` 返回 `200` 及 `{ status: "ok", timestamp, uptime }`，响应头为 `Cache-Control: no-store`。
- **第一方统计**：Web 的 `lib/analytics.ts` 与 API 的 `analytics`、`usage`、`mcp-telemetry` 模块记录页面访问、有效停留、MCP 调用和提示词使用次数。生产环境要求把 `/api/analytics/` 和 `/api/effects/` 按上面的路由转发到 API，并设置 `FEELCURVE_USAGE_PORT=3001`。事件表只保留匿名标记、经离线库换算的地区、来源路径、公开参数、MCP 搜索结果数量和客户端声明的版本号，不保存原始 IP、完整 User-Agent、查询词、提示词正文或用户粘贴的源码；明细保留 90 天，由 `packages/api/scripts/analytics-maintenance.cjs` 清理，推荐安装 systemd timer 每天运行，并用 `packages/api/scripts/analytics-preflight.cjs` 做只读上线预检。口径和隐私边界见[管理员与统计](../admin/admin.md)。
- **管理员后台**：`/admin` 只在 API 数据库的 `User.isAdmin` 为真时可用，所有 `/api/admin/*` 请求由 `AdminGuard` 在服务端校验会话版本和权限。管理员账号用 `packages/api/scripts/admin-account.cjs` 在服务器上创建和重置，不经过公开注册。后台报表读取第一方事件表和历史汇总表，CSV 导出分页面、动效、地区、MCP 等维度。
- **访问统计（Umami）**：配置在 `packages/web/lib/analytics-config.ts`，默认关闭；仅记录页面访问和 `copy_prompt` 公开元数据（`slug`、`surface`、`stack`、`variant`、`lang`），不采集提示词正文或用户粘贴的源码。它与第一方统计相互独立，可以只启用其中一种。
- **错误上报（Sentry）**：配置在 `packages/web/lib/telemetry.ts`，默认关闭；构建期关闭 source map 上传，无 token 时构建不报错。

## 6. 详情页预设、使用指南与公开目录

详情页通过 `content/effects/presets.ts` 把两组覆盖值分别应用到规格默认值。先校验键名、类型、范围和步进，再规范化并检查三档是否重复。选中状态由所有参数推导，URL 继续使用实际值。首页卡片仍由 `cardPresetQuery` 处理。文字和列表演示在切换档位时取消尚未执行的滑块更新，一次提交完整配置。

`content/effects/guides.ts` 为每个动效保存五条双语场景、限制、调参建议、接入说明和人工推荐；详情页的适用场景、接入说明、技术规格和验收清单默认收起，点击标题展开。`lib/effect-guide.ts` 在服务端检查参数与目标，从已发布规格取名称。静态页面仅传当前页数据，相关链接不预取其他工作台。切换界面语言时重新选择文案，技术栈和提示词版本通过 `promptTarget` 与导出的文件范围、依赖同步。源码页签的 React 依赖仍来自构建时的清单。

`GET /catalog.json` 由 `app/catalog.json/route.ts` 在请求时生成，读取 `serverModules()` 的目录快照并响应 `max-age=0, must-revalidate`，发布或后台修改通过目录缓存失效后更新。可在本地运行 `curl http://127.0.0.1:3000/catalog.json`，发布地址为 [公开目录](https://feelcurve.com/catalog.json)。目录版本 1 允许新增字段，破坏兼容性的变更需升级版本。内容按当前已发布模块顺序组装，不读取请求信息。浏览分组排除 all，原始交互类型和中英文检索词保持不变。每项附一条场景摘要、完整预设、相关 slug 和实际实测状态。参数、提示词目标和链接用法见 [README](../../README.md#编程助手读取动效)。

生产构建后在另一终端启动本地站点，再从仓库根目录执行以下验收。脚本读取真实目录并在本地访问链接，浏览器截图和下载保存在 output 目录。

```powershell
npm run start --workspace @feelcurve/web -- -H 127.0.0.1 -p 3158
```

```powershell
$env:VERIFY_BASE="http://127.0.0.1:3158"
node packages/web/scripts/verify-p1-http.mjs
node packages/web/scripts/verify-p1.mjs
node packages/web/scripts/verify-p0.mjs
```
