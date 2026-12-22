# 架构与核心机制

本文档说明 FeelCurve 的整体模块划分、参数与提示词的数据流、双主题与动效舞台隔离策略，以及前后端在生产环境下的协作方式。

---

## 1. Monorepo 分层

项目拆分为两个独立 workspace：

- **`@feelcurve/web`（Next.js 16 App Router）**：纯静态/SSG 为主的动效展示与提示词工作台。所有动效渲染、参数调节、弹簧物理曲线计算和提示词拼装都在浏览器本地完成，不依赖后端即可完整运行。
- **`@feelcurve/api`（NestJS 11 + Prisma 6 + SQLite）**：轻量账号与认证服务，负责邮箱注册/登录、GitHub OAuth 和 `fc_session` 会话签发。

### 生产环境路由分流

线上由 Nginx 统一接入 HTTPS（`https://feelcurve.com`）并按路径分流：

```text
https://feelcurve.com/api/auth/*  ──▶  127.0.0.1:3001 (NestJS: feelcurve-api)
https://feelcurve.com/api/health  ──▶  127.0.0.1:3000 (Next.js: feelcurve-web)
https://feelcurve.com/*           ──▶  127.0.0.1:3000 (Next.js: feelcurve-web)
```

保持同源后，`SameSite=Lax` 的 `httpOnly` 会话 Cookie 可以在前后端间直接传递，无需跨站 Cookie 配置。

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

## 3. 双注册表与导入期一致性校验

提示词导出脚本（`scripts/export-prompts.ts`）和单测在纯 Node 环境下运行，不能直接导入包含客户端 React/Motion 依赖的 Demo 组件，因此动效注册表拆为两份：

- `packages/web/content/effects/registry.ts`：完整模块（`spec + Demo + buildPrompt`），供前端页面使用。
- `packages/web/content/effects/prompt-modules.ts`：纯数据与提示词模块（`spec + buildPrompt`），供 CLI 导出与单元测试使用。

两份列表在 `registry.ts` 导入时即调用 `assertEffectRegistries()` 校验顺序和对象引用是否完全一致，并在 `tests/registry.test.ts` 与 `tests/effect-library.test.ts` 中做全量回归。

---

## 4. 双主题外壳与动效舞台隔离

前端外壳样式位于 `packages/web/app/(swiss)/globals.css`：

- **外壳双主题**：通过 `<html data-theme="light | dark">` 切换全站语义 CSS 变量（`--bg`、`--surface`、`--ink`、`--border`、`--primary`、`--accent` 等）。`layout.tsx` 注入了一段极简同步初始化脚本读取 `localStorage["fc-theme"]`，避免首屏闪烁。
- **动效舞台独立作用域（`.demoStage`）**：15 个动效组件自身使用了基于 Tailwind `@theme` 的语义色（`--color-surface`、`--color-line`、`--color-ink` 等）以及各自的圆角和光影。`.demoStage` 仅向内部注入干净的深色或浅色舞台环境变量（`data-stage-theme="dark | light"`），**绝不覆盖组件的 `border-radius`、阴影或内部色彩**，确保每个组件呈现原本的设计质感。

---

## 5. 可观测性与健康检查

- **健康检查**：`GET /api/health` 返回 `200` 及 `{ status: "ok", timestamp, uptime }`，响应头为 `Cache-Control: no-store`。
- **访问统计（Umami）**：配置在 `packages/web/lib/analytics-config.ts`，默认关闭；仅记录页面访问和 `copy_prompt` 公开元数据（`slug`、`surface`、`stack`、`variant`、`lang`），不采集提示词正文或用户粘贴的源码。
- **错误上报（Sentry）**：配置在 `packages/web/lib/telemetry.ts`，默认关闭；构建期关闭 source map 上传，无 token 时构建不报错。
