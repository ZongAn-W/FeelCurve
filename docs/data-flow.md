# FeelCurve 数据流

两张图都按当前仓库代码整理，可点击查看原尺寸：

- 总览：[feelcurve-data-flow.svg](diagrams/feelcurve-data-flow.svg)（[PNG](diagrams/feelcurve-data-flow.png)，3600×2420）
- 统计与计数细图：[feelcurve-usage-pipeline.svg](diagrams/feelcurve-usage-pipeline.svg)（[PNG](diagrams/feelcurve-usage-pipeline.png)，3600×3208）

## 1. 系统边界

| 节点 | 位置 | 说明 |
| --- | --- | --- |
| 浏览器页面 | `packages/web`（Next.js 16，:3000） | 渲染公开目录、工作台、管理后台；页面只读接口，复制才写服务端 |
| MCP 网关 | `packages/web/app/mcp/route.ts` | 无状态 Streamable HTTP，带 Host / Origin 白名单，不查数据库 |
| API | `packages/api`（NestJS 11，:3001） | 全局 `/api` 前缀，`ValidationPipe`，业务写入与读取都在这里 |
| Prisma / SQLite | `packages/api/prisma/schema.prisma` | 本地文件数据库，单写者 |
| Nginx | 部署层 | 把 `/api/effects`、`/api/admin`、`/api/analytics` 转到 API；`/mcp`、`/catalog.json` 留给 Web |

## 2. 总览：五条数据流

| 编号 | 发起方 | 处理方 | 数据落点 | 说明 |
| --- | --- | --- | --- | --- |
| ① 公开读取 | 访客 / 登录用户、MCP 客户端 | Next.js 公开接口、`/mcp` | 无（内容包只读，每次按图构建） | `EffectSpec`、预设、中英文提示词模块同一份源，经 `/catalog.json`、`/api/effects/*` 对外 |
| ② 账号与互动 | 页面 `AuthProvider` | `AuthController` → `AuthService` | `User`、`Favorite`、`Like` | JWT 只放 `{ sub, sv }`，Cookie `fc_session`；`sessionVersion` 变更即全端下线 |
| ③ 页面统计 | `PageTracker` / 心跳 | `AnalyticsController` → `AnalyticsService` | `PageViewEvent`、`VisitSession` | 访客 ID 只在浏览器；服务端 HMAC 成 marker 后入库，内存队列串行写 |
| ④ 复制计数 | 工作台 / 详情页 | `CopiesController` → `CopiesService` | `PromptCopy`、`PromptCopyWindow`、`UsageEvent` | 5 分钟窗口去重，区分原始次数与有效次数；同 IP + slug + requestId 合并进行中请求 |
| ⑤ MCP 用量 | MCP 网关 `after()` | 回环调用 `/api/internal/mcp-usage`、`/api/internal/mcp-events` | `McpPromptUse`、`McpCallEvent`、`UsageEvent` | 仅从 127.0.0.1 回环；1.5s 超时，失败不影响 MCP 响应 |

读取侧：公开用量走 `GET /api/effects/usage`；管理端全部经 `AdminGuard`（验签 + 查库校验 `isAdmin` 与 `sessionVersion`），只读聚合，导出走 `/api/admin/export/*` CSV（`Cache-Control: private, no-store`）。

## 3. 写入链路细图（四种计数）

1. **页面访问与停留**  
   `page-analytics.ts` 在首次加载、切页时发 `/api/analytics/pageview`（eventId、path、visitorId、sessionId、width、prevPath、referrerHost、notFound）；心跳只在页面可见时计时，每 15s 或切后台 / `pagehide` 时发 `/api/analytics/heartbeat`（deltaMs 服务端封顶 30s，单次请求客户端上限 120s）。  
   服务端按 IP 限流（页面 180/min、心跳 150/min），Bot UA 与 `/admin`、`/api`、`/mcp`、静态文件直接忽略；`visitorMarker` / `sessionMarker` 由 `ANALYTICS_SALT` 做 HMAC；`pageViewEvent` 以 `eventId` 唯一索引去重，同事务维护 30 分钟滑动窗口的 `VisitSession`；心跳 180s 内在内存 Map 去重，仅累加 `engagedMs`。

2. **提示词复制**  
   只有剪贴板写入成功后才 `recordPromptCopy`，只发送 `slug`、`surface`、`stack`、`variant`、`lang`、`requestId`、`browserId`，不发送提示词正文。`CopiesService` 在 `writeTail` 串行事务里：清过期窗口 → `claimWindow` 判定是否首次使用（访客按 browser marker；登录查 browser + account，访客转登录不重复计有效）→ upsert `PromptCopy` 的 `count` / `effectiveCount` → best-effort 写 `UsageEvent`（失败只告警，不回滚计数）。

3. **MCP 用量**  
   网关在响应成功后通过 `after()` 上报：`get_effect_prompt` 成功调用触发 `usageReporter` → `POST /api/internal/mcp-usage`，去重 marker 为 `(slug, "mcp:" + client, IP)`，窗口 5 分钟，upsert `McpPromptUse`，同事务写 `UsageEvent(source="mcp")`。

4. **MCP 调用与协议遥测**  
   工具调用与协议方法（`initialize`、`tools_list`、其它方法）收集为最多 64 条的批次 → `POST /api/internal/mcp-events`；服务端做白名单归一化（工具、客户端、错误分类、时长 0–60s、slug 必须为 live slug），一个事务批量写 `McpCallEvent`。

## 4. 数据模型分组（`packages/api/prisma/schema.prisma`）

| 分组 | 模型 |
| --- | --- |
| 账号与互动 | `User`、`EffectFavorite`、`EffectLike`（同一 user + slug 唯一约束） |
| 复制计数 | `PromptCopy`（按 slug + stack + variant + lang 保留 `count` 与 `effectiveCount`）、`PromptCopyWindow`（5 分钟 marker，`claimedAt`、`unclaimed`） |
| 页面统计 | `PageViewEvent`、`VisitSession` |
| MCP 统计 | `McpPromptUse`（按 slug + stack + variant + lang + client）、`McpCallEvent` |
| 统一明细 | `UsageEvent`（`source` 为 `web` / `mcp`，记录 `effective`、`dedupReason`、`actorMarker`、地区与设备分类） |
| 历史遗留 | `Effect`、`PromptCopyDay` 未接入当前写入链路 |

## 5. 保留与维护

- 明细 90 天：`UsageEvent`、`PageViewEvent`、`VisitSession`、`McpCallEvent` 由 `packages/api/scripts/analytics-maintenance.cjs` 清理，默认 dry-run，需 `--prune --yes` 才删除，没有自动清理任务。
- `PromptCopy`、`McpPromptUse` 等聚合计数长期保留，不清洗。
- 管理端 `system` 接口返回的 `retention` 字段即上述规则。

## 6. 隐私与一致性

- 原始 `visitorId`、`sessionId`、`browserId` 只存在浏览器本地；IP 只在写入瞬间参与 HMAC 或离线 Geo 归类，落库的是 marker 与地区、UA 粗分类，不保存原始值、请求正文或提示词内容。
- 三个写入服务各自维护进程内串行队列（`writeTail`）与积压保护（Analytics 队列 ≥ 128 返回 429；Copies 的 MCP 回环 ≥ 64 返回 429；Telemetry ≥ 64 静默跳过），写入经 Prisma 事务，SQLite 单写者。
- 第三方 Umami / Sentry 均可选，默认关闭，关闭时页面埋点与错误上报为空操作。

## 7. 源码索引

- `packages/web/lib/page-analytics.ts`、`packages/web/lib/prompt-copies.ts`、`packages/web/lib/analytics.ts`
- `packages/web/app/mcp/route.ts`、`packages/web/lib/mcp/server.ts`、`packages/web/lib/mcp/usage.ts`
- `packages/api/src/analytics/analytics.service.ts`、`packages/api/src/analytics/analytics.controller.ts`
- `packages/api/src/copies/copies.service.ts`、`packages/api/src/copies/copies.controller.ts`
- `packages/api/src/analytics/mcp-telemetry.ts`、`packages/api/src/analytics/mcp-telemetry.controller.ts`
- `packages/api/src/auth/*`、`packages/api/src/reactions/*`、`packages/api/src/admin/*`
- `packages/api/prisma/schema.prisma`、`packages/api/scripts/analytics-maintenance.cjs`
