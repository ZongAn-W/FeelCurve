# 数据流与统计链路

本文用两张图和四条链路说明请求怎样在 Web、API 和 SQLite 之间流动。字段、错误码和示例见 [HTTP 接口参考](../backend/api.md)；使用次数和后台口径见 [管理员手册](../admin/admin.md)；表结构和清理步骤见 [数据库与维护](../backend/database.md)。模块分工和动效参数机制见[架构说明](architecture.md)。

## 两张图

第一张看整体边界：浏览器、Next.js、NestJS、SQLite、Nginx 和 MCP 客户端各自负责什么，哪些写入绕过账号服务。

![FeelCurve 数据流总览：浏览器、Web、MCP、API 与 SQLite](diagrams/feelcurve-data-flow.png)

[查看 SVG 源文件](diagrams/feelcurve-data-flow.svg)

第二张按链路展开：页面访问、网页复制、MCP 获取与调用、只读报表和 90 天清理分别写哪些表、读哪些表。

![FeelCurve 统计与计数流水线：页面访问、网页复制、MCP 与报表](diagrams/feelcurve-usage-pipeline.png)

[查看 SVG 源文件](diagrams/feelcurve-usage-pipeline.svg)

两张图整理于 2026-12-29，依据当时的仓库代码。修改接口、数据表、去重规则或保留策略时，先更新对应文档，再同步重画图片。图片里的文字是说明，实际契约以接口文档和源码为准。

## 请求边界

生产环境由 Nginx 统一处理 HTTPS。`/api/auth/`、`/api/effects/`、`/api/admin/` 和 `/api/analytics/` 转到本机 3001 端口，其余页面、静态资源、`/catalog.json`、`/effects/:slug/*`、`/mcp` 和 `/mcp.md` 由 Next.js 的 3000 端口处理。`/api/internal/` 不对外转发，只有同机 Web 进程能访问。路由表见[部署手册](../../deploy/README.md#路由分流)。

Web 和 API 都只读写各自的进程内存与文件。SQLite 只由 API 通过 Prisma 访问，Web 不直接打开数据库。管理后台的 `/admin` 页面在浏览器中运行，数据来自 `/api/admin/*`。目录、MCP 与只读规格由 Web 的 `serverModules()` 读取 API 的公开目录快照（`/api/effects/catalog`，60 秒缓存，可被目录标签失效），API 不可用时回退到构建内的官方实现；官方页面构建只依赖提交内的快照和站点依赖。

## 页面访问

1. 访问者打开页面，站点脚本在客户端生成匿名访客编号和会话编号，向 `POST /api/analytics/pageview` 发送路径、来源域名、视口宽度、界面语言和首访来源参数等信息。刷新、客户端路由切换和前进后退各记一次，查询参数变化不新建访问。
2. 页面在前台可见期间发送 `POST /api/analytics/heartbeat`。每次心跳最多计入 30 秒，页面切到后台后停止累计。
3. API 校验字段、排除后台路径和自动化客户端，用可信代理传入的 `X-Real-IP` 在写入时解析地区，用 User-Agent 归类设备、浏览器和系统。原始 IP、完整 User-Agent 和完整访客编号不进入明细表。
4. 写入三张表：`PageViewEvent` 保存单次访问，`VisitSession` 按同一访客 30 分钟无活动切分会话，首次访问还会写入 `VisitorAttribution`。访客编号、会话编号和登录账号编号由服务端用 `ANALYTICS_SALT` 生成带用途前缀的 HMAC 标记，未设置时使用 `JWT_SECRET`；更换密钥后旧标记无法和新标记匹配。首访归因只接受白名单内的 `utm_source`、`utm_medium`、`utm_campaign` 和广告点击编号类型，不保存广告点击编号原值或完整来源地址。

后台的 PV、UV、会话、停留、跳出、来源和地区由这些明细计算。保留期是 90 天，过期明细需要运行维护脚本或部署 systemd timer 清理。清理前会补齐并核对每日汇总，清理后历史只剩每日汇总，不能还原到访客、日期或地区。接口字段见 [HTTP 接口参考](../backend/api.md#页面访问和停留)，指标定义见[管理员手册](../admin/admin.md#页面访问停留和来源)。

## 增长交互、账号事件与长期汇总

1. 前端通过 `POST /api/analytics/events` 上报白名单交互：行动按钮点击、搜索结果点击（只存结果数量和位置）、复制参数链接、按格式导出、登录或注册引导和方式选择。参数值、搜索词、提示词正文和源码都不在请求字段中。
2. 收藏和点赞接口只在状态实际新增或删除时写入增长事件，并发重复设置或取消不会产生多条记录或重复事件。注册、登录和退出由 API 在服务端写入 `AccountEvent`（`action` 为 `register`、`login` 或 `logout`），失败只保存标准化原因；邮箱验证、找回密码和 GitHub 绑定不作为独立的账号事件类型。邮箱注册或 GitHub 首次注册成功时写入 `UserAttribution`，把浏览器首访归因关联到匿名账号标记。
3. 网页复制和提示词使用请求会携带匿名访客、会话与页面上下文，登录时由服务端会话补充账号标记。`UsageEvent` 仍严格按原有五分钟规则判断有效次数，新增字段只用于分析和去重，不改变公开使用次数。
4. 每日汇总写入 `DailyMetric`：流量、渠道、活动、落地页、设备、语言、新老访客、页面、组件、注册、激活和按注册周拆分的留存计数。报告请求会补齐缺失的每日汇总；管理员也可以用 `POST /api/admin/growth/rollup` 重算指定范围。明细清理前会先生成或补齐汇总。
5. 新库的首次有效采集在 `DailyMetric` 写入 collection marker（可信采集起点），旧库先确认已有历史，不会在首次写入时把当天记作起点。各采集入口在写入事件时检查 marker，已有判定后只做存在性检查；marker 不随明细清理删除。口径见[采集起点](../admin/admin.md#采集起点与跨分组计数)。

## 网页提示词复制

1. 用户在页面或工作台复制提示词。复制成功后，浏览器调用 `POST /api/effects/:slug/copies`，带上技术栈、版本、语言、`requestId` 和可选的浏览器编号、上下文位置。上报失败不会重试，因此次数可能少于实际复制。
2. API 用后端目录校验 slug、参数枚举和请求编号，并限制每个来源地址每分钟 30 次。同一地址、slug 和请求编号在窗口内只处理一次。
3. 服务端确定本次身份。登录用户用会话中的用户编号生成标记，游客用页面提供的浏览器编号生成标记。游客登录后沿用这台浏览器已经计入的记录，登录后的复制会刷新本地标记。
4. 同一个动效编号五分钟内重复有效上报只计一次。API 在 `PromptCopyWindow` 中占用窗口标记，把原始次数写入 `PromptCopy.count`，把符合五分钟规则的一次写入 `PromptCopy.effectiveCount`，无论有效还是重复都写一条 `UsageEvent`。重复记录的 `effective=false`，去重原因写入 `dedupReason`。
5. 页面显示的公开总数来自 `GET /api/effects/usage` 和 `/api/effects/copies`。五分钟内的重复复制不会让有效总数增加，但原始次数和明细仍会增加。

`PromptCopy` 是累计表，保存各动效、技术栈、变体和语言的网页复制次数与有效次数。`PromptCopyDay` 是旧版按日去重留下的回溯表，新链路不再写入。旧版每日标记、旧总量和明细的差额在后台显示为 `legacy`，只能从汇总还原。`PromptCopyWindow` 的过期行由 API 在写入去重记录时清理，不影响累计值。

## MCP 获取与调用

1. MCP 客户端（Codex、Cursor、Claude 等）向 `/mcp` 发送 Streamable HTTP 请求。路由由 Next.js 处理，通过 `serverModules()` 读取与站点相同的动效规格和提示词；公开目录快照来自 API 并缓存 60 秒，失败时回退到构建内的官方实现。MCP 不要求登录，Web 也不直接访问 SQLite。
2. 三个工具是 `search_effects`、`get_effect` 和 `get_effect_prompt`。只有 `get_effect_prompt` 成功返回提示词后才算一次获取。Web 服务端读取客户端声明的客户端类别和来源地址，异步向 `POST /api/internal/mcp-usage` 上报；调用事件按批发往 `POST /api/internal/mcp-events`。
3. 内部接口只接受回环地址，并要求 `X-Feelcurve-Source: mcp`。`mcp-usage` 拒绝带 `Origin`、`X-Real-IP`、`X-Forwarded-For` 或 `Forwarded` 的请求，地区由请求体里的地址解析；`mcp-events` 允许用可选的 `X-Real-IP` 解析地区，拒绝 `Origin`、`X-Forwarded-For` 和 `Forwarded`。浏览器和公网请求不能直接调用。
4. API 校验上报后写入两组数据。获取记录进入 `McpPromptUse` 和来源为 `mcp` 的 `UsageEvent`，按动效、客户端类别和地址五分钟去重，与网页复制分开。调用记录进入 `McpCallEvent`，保存工具或协议方法、客户端类别、客户端版本、成功状态、错误分类、耗时、动效维度，以及成功搜索的结果数量；查询词和筛选值不入库。Web 是无会话模式，版本号从 `initialize` 请求体或新版客户端每次请求携带的 `_meta` 客户端信息中读取：只有 `initialize` 协议事件保存握手版本，工具调用只保存当次请求能拿到的版本，两者在后台分开计数。
5. 没有设置 `FEELCURVE_USAGE_PORT`，或请求没有可信来源地址时，Web 不上报明细，后台只剩历史汇总或空数据。上报失败不影响 MCP 响应，也不会重试。

`McpPromptUse` 是长期累计表，`McpCallEvent` 和 `UsageEvent` 是 90 天明细。后台 MCP 报表合并这两类数据，查看[管理员手册](../admin/admin.md#mcp-统计)和 [MCP 协议参考](../mcp/mcp-protocol.md)。

## 只读报表与维护

- 后台接口在请求时查询 SQLite，按 `Asia/Shanghai` 自然日聚合。`DailyMetric` 预先保存每日匿名汇总，供长期趋势、渠道和 cohort 查询；最近 90 天的明细仍按需查询。`/api/admin/system` 给出主要明细表行数、最早采集时间、待清理数量和数据库估算大小。
- CSV 导出使用同一套查询和日期参数，单次最多 20000 行使用明细，超出时通过响应头标出截断。导出文件可能包含账号、地区和使用明细，按管理员手册限制分享范围。
- 明细保留 90 天。`packages/api/scripts/analytics-maintenance.cjs` 默认只输出报告，`--rollup` 可补齐长期汇总，加上 `--prune --yes` 会先补齐并核对每日汇总，再按批删除过期行；写模式使用独占锁避免并发。推荐用 `deploy/feelcurve-analytics-maintenance.timer` 每天自动执行，安装步骤见[部署手册](../../deploy/README.md#统计维护与上线预检)。它保留所有累计表和 `DailyMetric`，清理后短期趋势变短，`legacy` 可能变大。操作步骤见[数据库与维护](../backend/database.md#清理-90-天前的明细)。
- 备份用 SQLite 在线备份接口，恢复时停 API 并保留现有库副本。结构升级按 `prisma/changes/*.sql` 补齐缺少的文件，不要让旧版代码依赖被删除的新表。

## 隐私边界

原始 IP 只在写入时用于解析地区，完整 User-Agent 只在解析设备类别时使用，二者都不落库。明细表不保存完整访问编号、客户端令牌、MCP 查询词、提示词、源码、会话内容、搜索词、参数值或广告点击编号原值，也不把 MCP 使用关联到账号或真实身份。网页复制、阅读交互与注册登录只在匿名标记层面关联，每日汇总只保留计数字段。统计用的 HMAC 密钥只保存在 API 环境变量中。需要核对某个字段是否会被记录时，先查[表结构](../backend/database.md#表结构)和接口白名单，再改代码。
