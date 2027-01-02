# 管理员手册与统计口径

[动效管理、源码上传与评级导入导出](catalog.md)

[接口参考](../backend/api.md) · [数据流与统计链路](../architecture/data-flow.md) · [部署手册](../../deploy/README.md) · [数据库维护](../backend/database.md) · [本地启动 API](../../packages/api/README.md)

后台入口为 `/admin`。页面复用站点的邮箱登录，未登录时跳到 `/login?next=/admin`，普通账号会看到无访问权限的提示。管理权限来自数据库的 `User.isAdmin`，每个 `/api/admin/*` 请求都会重新检查 JWT、用户是否存在、`sessionVersion` 和管理员标记。

## 创建和停用管理员

仓库没有公开的管理员注册接口。管理员账号由服务器或本地终端上的脚本创建。脚本默认使用环境变量或当前目录的 `.env`。管理员、预检和维护脚本都接受 `--db=<文件>` 和 `--db <文件>`，请指定已经存在的 SQLite 文件。先在只读预检报告中核对实际路径 `databaseFile`。旧版统计维护和预检脚本只识别等号写法。

```sh
cd packages/api
node scripts/admin-account.cjs create --email admin@example.com --out /path/to/admin-credentials.json
node scripts/admin-account.cjs list
node scripts/admin-account.cjs reset-password --email admin@example.com --out /path/to/admin-reset.json
node scripts/admin-account.cjs disable --email admin@example.com
node scripts/admin-account.cjs enable --email admin@example.com
node scripts/admin-account.cjs revoke-sessions --email admin@example.com
```

- `create` 生成 32 位随机密码，用 bcrypt 12 轮保存。省略 `--email` 时会生成一个随机的 `admin-` 开头邮箱。请给 `--out` 指定私有目录中的新文件。在支持 POSIX 权限的系统中，文件按 0600 创建，新目录按 0700 创建。只有显式改用 `--print-password` 才会把密码打印到终端。
- `reset-password` 同样需要从两种输出方式中选择一种。文件已存在、无法写入或未指定输出方式时不会提交账号更改。成功重置会撤销该账号的现有会话。
- `disable`、`enable` 和 `revoke-sessions` 会让 `sessionVersion` 加一，旧浏览器中的会话随即失效。
- `list` 只输出管理员账号的邮箱、名称、创建时间和最近登录时间，不输出密码。
- 凭据文件不要放进 Web 发布目录、上传归档或 Git。保存到密码管理器后删除临时文件。管理员登录后可以在后台修改自己的密码，修改后当前浏览器换发新 Cookie，其他会话失效。

生产环境执行前先按[数据库维护](../backend/database.md)完成在线备份。生产脚本位于 `feelcurve-api` PM2 实际工作目录下的 `scripts/`，用 `pm2 show feelcurve-api` 的 `exec cwd` 确认当前目录。

## 日期范围和时区

所有报表按 `Asia/Shanghai` 的自然日统计，接口返回的 `range` 给出实际使用的 `from`、`to` 和 `days`。

| `range` 参数 | 含义 |
| --- | --- |
| `today`、`yesterday` | 当天或前一天 |
| `7d`、`14d`、`30d`、`90d` | 含今天在内的最近 N 个自然日 |
| `thisMonth`、`lastMonth` | 当前或上一个自然月 |
| `all` | 全部历史。使用次数和累计值包含明细事件上线前的历史汇总 |
| `custom` 或省略 `range` 并给出 `from`、`to` | 自定义闭区间，格式 `YYYY-MM-DD`，最长 732 天 |

不传参数时默认为 `7d`。`from` 晚于 `to` 会返回 400。自定义日期晚于今天时先截到今天，再按实际天数计算上一期。趋势接口可用 `granularity=hour|day|week|month` 指定粒度，不传时 1–2 天用小时、3–62 天用天、63–240 天用周、更长的范围用月；若所选范围只有可信每日汇总而没有对应小时明细，默认粒度会自动改为按天，显式请求 `hour` 时不可用的小时桶仍返回 `null` 并说明原因。小时粒度最多覆盖 7 天。未到的小时标为 `uncollected`，正在采集的时段标为 `partial`，采集起点之前、已归档缺汇总或无法确认的数据标为不可用。`trackingStartAt` 是最早保留的使用、访问或调用明细时间，清理后会变化；全时间范围使用可信采集起点，不会因为最早的明细已清理而缩短。

概览在明细过期后用已有日汇总补齐浏览量和使用次数。每日汇总不能还原跨天独立访客或小时分布。若区间访客不能去重，`uv` 返回 `null`；旧汇总缺少 MCP 次数、日期覆盖不全或无法证明时，对应指标返回 `null`，`pvComplete` 或 `usageComplete` 为 `false`，CSV 留空而不是写 0。在可信采集起点之后的保留期空日按真实 0 计；起点之前的日期属于未采集，已过期但没有完整汇总的日期无法计算。上期指标单独返回能证明的数值，当前期缺失导致无法比较时附加 `comparison_unavailable`，页面不计算涨跌。全部时间的使用次数来自累计计数器，页面数据只取可信采集起点之后；趋势在无法确认采集起点时返回空桶和不可用说明，不把当前最早明细当成历史起点。新库只在没有任何更早数据时写入首次采集 marker；旧库若已有 90 天前归档汇总，全时间从最早归档汇总日算起。

## 如何理解使用次数

后台的“使用次数”统计提示词被取走的次数，分网页复制和 MCP 获取两个来源，相关接口是 `GET /api/effects/usage` 和 `/api/effects/copies`。

- **原始次数**：通过接口校验的实际请求次数。网页端在复制成功后上报，MCP 端在成功返回提示词后由 Web 服务上报到本机 API。同一动效在五分钟内重复复制或获取只计一次有效使用，归入窗口内第一次使用的技术栈、提示词版本和语言。
- **有效次数**：按上面的五分钟规则计入的次数。重复请求仍保留为明细行，标记 `effective=false`，`dedupReason` 可能是 `window_duplicate`，旧规则产生的数据标记为 `same_day_duplicate`。`first_use` 是首次使用的有效记录。
- **网页去重身份**：登录用户使用服务端会话身份，游客使用浏览器本地的随机编号。游客登录后会沿用这台浏览器已计入的游客记录；登录后的复制会刷新浏览器标记，因此退出后五分钟内不会再次按游客计入。清除本地数据、换浏览器或超过五分钟后再次复制，可能让游客重复计入。缺少可靠的两种身份时只记原始次数，原因是 `missing_identity`。
- **MCP 去重身份**：按动效、出口 IP 和客户端类别生成五分钟标记，与网页分开去重。客户端类别取自客户端声明或 User-Agent，无法识别时归入 `other`。这个类别不代表已经验证的客户端身份。
- **历史数据**　`legacy` 是累计计数器 `PromptCopy` 与 `McpPromptUse` 减去仍可查询的明细。差额包括启用明细前的使用、已清理的明细和写入明细失败的操作。没有日期或地区的信息不会凭空分摊。`PromptCopyDay` 保存旧版每日标记，只用于回溯，不参与新计数。
- **延迟和失败**：网页复制上报在复制成功后进行，MCP 上报在响应成功返回后异步进行。上报失败不重试，因此使用次数可能少于实际复制或获取的次数，但不影响复制、页面和 MCP 响应。

单进程内每个来源地址每分钟最多提交 30 次复制上报，超过返回 `429 COPY_RATE_LIMIT`；同一窗口内同一地址、slug 和请求编号复用已有结果。MCP 侧使用五分钟窗口时，服务重启不会清掉数据库中已经计入的标记，只剩进程内的限流计数会重置。

## 页面访问、停留和来源

第一方访问统计由站点自己的脚本上报到 `POST /api/analytics/pageview` 与 `POST /api/analytics/heartbeat`，接口字段见 [HTTP 接口参考](../backend/api.md)。

| 指标 | 口径 |
| --- | --- |
| PV | 页面首次加载、刷新、客户端路由切换以及前进后退各计一次；查询参数或动效参数变化不算新访问。标签页隐藏超过 30 分钟后恢复，服务端在首个有效心跳补记一次当前页面的 PV |
| UV | 浏览器本地随机编号经服务端 HMAC 生成的匿名访客标记，在所选日期范围内去重，不能把每日 UV 相加 |
| 会话 | 同一标签页连续 30 分钟无活动后重新建立会话，未满 30 分钟的心跳沿用原会话。超过阈值的标签页恢复后，首个有效心跳按原访客建立新会话，当前页面作为新会话的入口和退出页，原会话的退出页和最后浏览日保持不变。新访问记录使用服务端会话 ID，旧记录按仍可查的会话时间匹配 |
| 有效停留 | 只累计前台可见的时间，换页和隐藏时结算原页面的停留；恢复后的计时从页面重新可见开始，隐藏时长不计入，单次心跳最多计入 30 秒。实时活跃访客按访问和有效心跳的最后活动时间去重，恢复后的有效心跳计入活跃访客 |
| 来源渠道 | 首次进入页面的外部来源和内部跳转。统计只保存来源域名，不保存带查询参数的完整地址 |
| 设备、浏览器、系统 | 由 User-Agent 解析出的类别；不保存完整 User-Agent |
| 地区 | 使用 `ip2region` 离线库，根据 Nginx 传入的可信 `X-Real-IP` 换算到国家、省级和主要城市；私网、回环、保留地址和无法识别的地址记为未知 |
| 排除项 | 后台页面、API、静态资源、健康检查、自动测试和自动化客户端，以及明确标记的排除路径 |

页面列表、详情和 CSV 对会话入口与退出使用同一口径：入口按会话开始当天和第一个页面归属；退出按该会话最后一次页面浏览的页面和日期归属。跨午夜会话在第二天显示退出，合并日期范围查询时仍只算一次会话。只有一个页面的会话同时计入入口和退出。

统计表不保存原始 IP、完整 User-Agent、完整客户端标识、MCP 查询词、提示词或源码。原始访问事件和每日去重标记都保留在各自的表中，`ANALYTICS_SALT` 用于生成匿名 HMAC；未设置时回退到 `JWT_SECRET`。更换密钥后旧的匿名访客标记不再与新的标记匹配。

页面分析的“人均复制次数”用网页原始复制次数除以该页面 UV。详情页使用该动效各入口的全部网页复制，首页使用工作台（`hero`）入口的复制。组件分析的“人均有效复制”使用可查询的有效网页复制次数除以详情页 UV。两项都要求至少 10 位访客，界面和 CSV 均显示次数。增长分析的复制转化率按访客人数计算。

## 增长、归因与长期汇总

后台“增长”页面（`GET /api/admin/growth`）把匿名访问、关键交互、注册和后续使用串成一条链路，用于观察渠道、活动与留存。它不需要访客先注册。

- **匿名标记**：访客编号、会话编号、账号编号和网页复制浏览器编号都只在服务端转换成带用途前缀的 HMAC 标记。`ANALYTICS_SALT` 优先，未设置时回退到 `JWT_SECRET`。原始编号不落库。
- **首次归因**：首次公开页面访问写入 `VisitorAttribution`，保存首次落地页与类型、来源渠道、清洗后的来源域名、`utm_source`、`utm_medium`、`utm_campaign` 和广告点击编号类型（`gclid`、`fbclid`、`msclkid`、`ttclid`、`other`，不保存编号原值），以及界面语言、视口档位、设备与地区类别。同一浏览器之后的访问复用首次归因。
- **注册归因**　邮箱或 GitHub 注册成功时写入 `UserAttribution`，关联当时的匿名访客、首访归因和账号标记，记录注册日、注册周及注册方式。按渠道、来源、媒介和活动名区分活动。“先使用后注册”按事件发生顺序判断。历史账号没有归因时不回溯猜测。
- **增长交互**：`GrowthEvent` 只接受白名单事件和字段：`cta_click`、`search_result_click`（只存结果数量和点击位置）、`copy_link`、`export`（格式）、`auth_prompt`、`login_start`、`register_start`。`favorite_added`、`favorite_removed`、`like_added`、`like_removed` 由收藏和点赞接口在状态实际变化时写入。搜索词、筛选值、参数值、提示词正文、源码和剪贴板内容都不采集。
- **账号事件**　`AccountEvent` 记录注册、登录和退出，失败原因只存标准化类别，不保存邮箱、密码、验证码或第三方令牌。邮箱验证与密码重置未单独统计。
- **页面访问与复制关联**：`PageViewEvent` 和 `UsageEvent` 增加匿名访客、会话、登录账号标记，以及页面路径、页面类型和界面语言。登录后的页面访问和复制会带上账号标记，用于按账号统计首次核心动作、激活和回访。
- **核心动作**　有效网页复制、导出提示词或复制链接。收藏与点赞单独展示。注册后 7 天内首次完成核心动作计为激活，归入注册日。D1、D7、D30 分母只包含已到相应观察日的注册用户，尚未到期时不显示比例。
- **转化率与漏斗**　近 90 天按所选区间去重。分母是有页面访问的访客，复制转化率按发生过网页复制的访客计算，注册转化率按访问后注册的访客计算。漏斗依次匹配访问、核心动作、注册、激活，每步按访客去重。注册总数和激活人数按账号统计。超出明细范围时采用每日去重人数合计，不提供精确漏斗，不与区间去重 UV 比较。旧汇总缺失的数据留空。
- **增长报表完整性**　所选范围只有每天都有完整明细或可信每日汇总时才会展示数值。保留期外的旧日期如果仍有完整明细但缺少汇总，查询前先补算；无法确认的日期和上期数据返回不可用状态与原因，中英文界面提示后不展示数值，不把它们当作零。查询只读汇总时不会用残缺明细覆盖已有归档。
- **长期汇总**：`DailyMetric` 保存每日匿名汇总，包括流量、渠道、活动、落地页、设备、语言、新老访客、页面、组件、注册、激活和按注册周拆分的留存计数。原始明细保留 90 天，长期趋势和 cohort 从每日汇总读取。
- **历史落地页访客**：旧版落地页汇总按设备与语言拆分，同一落地页的访客数不能再相加。后台保留这些行的页面浏览数，把访客和新访客留空，并返回 `landingHistoryComplete=false`；新汇总按渠道与落地页去重，不再写入设备与语言维度。
- **可信采集起点**：全时间范围的采集起点由 `DailyMetric` 中的 collection marker 或 90 天前已归档的每日汇总确定。新库在首次有效采集时写入 marker；已有历史的旧库只有在保留 90 天前归档汇总时才能确定起点。两者都没有的旧库，全时间范围显示不可用，不把当前最早保留的明细当作采集起点。marker 由各采集入口在产生有效事件时尝试写入，已存在或旧库已判定后只检查它是否存在；它保存在不参与明细清理的 `DailyMetric` 中，清理后仍然有效。
- **保留与清理**：`VisitorAttribution`、`UserAttribution`、`AccountEvent`、`GrowthEvent`、`PageViewEvent`、`UsageEvent`、`McpCallEvent` 和 `VisitSession` 的明细最长保留 90 天；清理前必须先生成或补齐每日汇总并核对覆盖。`PromptCopy`、`PromptCopyDay`、`PromptCopyWindow` 与 `McpPromptUse` 的累计和去重语义不变。
- **重新汇总**　`POST /api/admin/growth/rollup` 仅重算所选范围与最近 90 天的交集。维护脚本在清理前另外汇总待过期的日期。重复执行不会累加，数据缺失导致已汇总的注册、激活或回访人数下降时会中止写入并保留旧结果。清理遇到部分明细已删除但已有可信旧汇总的日期会跳过重算并继续清理该日剩余明细；没有可信旧汇总时停止清理、输出 `aborted` 并以非零状态退出，不删除该日明细。补齐缺失数据后可直接重跑，已完成日不会重复累加。

## MCP 统计

后台的 MCP 部分分两层：`McpCallEvent` 记录协议调用和工具调用，`UsageEvent` 中 `source=mcp` 的行记录成功返回提示词的获取次数。`McpCallEvent` 还会保存成功搜索的结果数量和客户端上报的版本号，不保存查询词。

- **调用次数**包括三个业务工具 `search_effects`、`get_effect`、`get_effect_prompt`，以及协议事件 `initialize`、`tools/list` 和归类为 `other` 的协议请求。成功率和耗时只统计业务工具。平均值和 P95 使用全部有耗时记录的成功和失败调用。
- **获取次数**只在 `get_effect_prompt` 成功返回提示词后会计入，按动效、技术栈、版本、语言和地区汇总，五分钟内重复获取只计一次有效次数。`search_effects` 和 `get_effect` 不产生使用次数。
- **客户端**来自请求声明或 User-Agent，取值为 `codex`、`cursor`、`claude`、`other`、`unknown`，不能作为身份依据。
- **搜索统计**　`search_effects` 成功且结果数量为 0 到 1000000 的整数时记录结果数量，缺失或非法的结果数不计作零结果。详情调用数除以成功搜索数表示调用次数比，包含直接查询和失败请求，数值可以大于 1。系统没有关联不同请求的用户轨迹。
- **客户端版本**：旧版客户端在 MCP `initialize` 的 `clientInfo.version` 上报，新版客户端会在每次请求的 `_meta["io.modelcontextprotocol/clientInfo"].version` 里携带相同信息。两种来源都只保留符合字母数字与 `._+-` 且不超过 32 个字符的值，其他值记为 `null`。协议事件只有 `initialize` 记录版本；后台版本表分开显示握手次数和工具调用，旧版客户端的工具调用没有版本，不会被归到握手时的版本下。
- 调用和获取分别上报，失败不影响 MCP 响应。没有传入 `FEELCURVE_USAGE_PORT` 或没有可信 `X-Real-IP` 时不上报明细，此时后台只显示历史总量或为空。
- `/mcp/setup` 的 PV 与 UV 来自页面访问统计，用于观察接入页效果。

MCP 协议细节和工具输入输出见 [MCP 协议参考](../mcp/mcp-protocol.md)。

## 账号、收藏和点赞

用户报表按自然日展示新增账号、登录用户的网页复制活跃人数、新增收藏和新增点赞。活跃人数只统计当天至少有一次网页提示词复制的登录账号，MCP 使用无法关联到账号。收藏和点赞趋势只覆盖数据库中当前仍存在的记录，取消收藏或取消点赞后相应记录会被删除，历史趋势可能随之变化。注册时间对全部账号可用；`registeredSince` 给出最早的账号创建时间。

## 管理员接口

所有接口都在 `/api/admin` 下，需要管理员会话，成功响应为 JSON（导出为 CSV），并带有 `Cache-Control: private, no-store`。日期参数统一使用上面的 `range`、`from`、`to`。未知查询参数会返回 `400 UNKNOWN_QUERY_PARAMETER`。分页默认每页 20、25 或 30 行，最多 100 行。

| 接口 | 用途与常用参数 |
| --- | --- |
| `GET /overview` | 概览。返回所选范围、今日、上一周期、累计、无明细总量 `legacy` 和最早可查记录 `starts` |
| `GET /trends` | 趋势序列。参数含 `granularity`；每桶返回 PV、UV、原始和有效使用、网页与 MCP 分项、新增账号和采集状态 |
| `GET /effects` | 动效排行。支持 `q`（按 slug 模糊匹配）、`source=all\|web\|mcp`、`slugs`（逗号分隔）、`sort`、`order`、`page`、`pageSize` |
| `GET /effects/:slug` | 单个动效详情。支持 `source`，返回按日、小时、技术栈组合、地区、来源渠道和最近事件的分布 |
| `GET /stacks` | 技术栈、版本和语言分布。支持 `source`、`slug`、`stack`，同时返回按组合拆分的 `combos`。全部时间使用累计计数 |
| `GET /usage` | 使用明细。支持 `slug`、`source`、`client`、`surface`、`country`、`region`、`stack`、`variant`、`lang`、`effective`、`authenticated`、`sort`（仅 `occurredAt`）、`order`、`page`、`pageSize` |
| `GET /pages` | 页面排行。支持 `q`（路径子串）、`pageType`、`sort`、`order`、分页。返回 PV、UV、会话、平均停留、跳出率、入口、退出、归因复制和人均复制次数 |
| `GET /pages/detail` | 单个页面详情。必填 `path`，返回按日序列、来源渠道、地区、设备、浏览器和最近会话等分布 |
| `GET /regions` | 地区分布。支持 `source=all\|web\|mcp\|pageview` 等取值，返回国家、地区、城市维度的访问或使用量 |
| `GET /mcp` | MCP 报表。返回工具调用与成功率、搜索统计、客户端版本、响应时间、协议事件、客户端、地区、获取次数、接入页 UV 和近期调用 |
| `GET /mcp/calls` | 调用记录。支持 `tool`、`client`、`success`、`errorCategory`、`page`、`pageSize`，默认每页 30 条。筛选只影响调用列表 |
| `GET /users/summary` | 账号与互动汇总。返回累计和范围内新增、GitHub 与邮箱账号占比、登录与游客使用占比、按日序列 |
| `GET /realtime` | 最近 5 分钟的活跃访客、最近 30 分钟的 PV 与复制、MCP 获取，以及最近 10 条使用事件 |
| `GET /growth` | 增长报表。返回指标与上一周期对比、注册漏斗、渠道、活动和落地页、日序列、关键事件、注册周留存和失败类别 |
| `POST /growth/rollup` | 按 `range` 或 `from`/`to` 重算每日长期汇总，返回覆盖天数和写入行数 |
| `GET /system` | 系统状态。返回明细覆盖时间、行数、8 类待清理数量、定时任务配置、最近一次成功清理的时间与行数、数据库估算大小 |
| `GET /recommendations` | 读取当前效果库推荐顺序；没有自定义记录时返回内置规则的结果 |
| `PUT /recommendations` | 保存后台自定义的推荐顺序，保存后效果库默认列表和详情页推荐随之更新 |
| `DELETE /recommendations` | 清除自定义顺序并恢复默认推荐规则 |

CSV 导出接口支持日期范围和页面的筛选参数，默认使用中文表头，`,` 和换行会被正确转义，响应以 UTF-8 BOM 开头。

| 接口 | 内容 | 额外参数 |
| --- | --- | --- |
| `GET /export/usage` | 使用事件明细，最多 20000 行，按时间倒序；超出时标出截断 | `slug`、`source`、`client`、`surface`、`country`、`region`、`stack`、`variant`、`lang`、`effective`、`authenticated` 等筛选 |
| `GET /export/effects` | 动效使用汇总 | `q`、`slugs`、`source`、`sort`、`order` |
| `GET /export/pages` | 页面访问汇总 | `q`、`pageType`、`sort`、`order` |
| `GET /export/regions` | 地区分布 | `source` |
| `GET /export/mcp` | MCP 调用和获取统计，包含搜索指标和全部客户端版本分布 | 日期范围 |
| `GET /export/stacks` | 技术栈、版本、语言组合 | `source`、`slug`、`stack` |
| `GET /export/overview` | 概览指标汇总 | 日期范围 |

导出响应头包含 `Content-Disposition`（文件名带日期）、`X-Export-Count`（实际导出行数）、`X-Export-Total`（满足条件的总行数）和 `X-Export-Truncated`（`true` 表示达到 20000 行上限）。CSV 文件包含用户数据或地区明细，分享前先确认接收范围。

## 常见问题

- **登录能成功但打开后台提示无权限**：确认账号的 `isAdmin` 为 `true`，并检查 API 是否使用了同一个数据库文件。普通注册账号不会获得管理员权限。
- **使用次数没有增加**：确认 API 正在运行、页面复制请求成功、MCP 的 `FEELCURVE_USAGE_PORT` 已设置且请求带有可信 `X-Real-IP`。五分钟内重复操作只计一次有效次数，仍可看到原始次数增加。
- **后台看不到页面访问**：确认 Nginx 已将 `/api/analytics/` 转发到 3001 并覆盖 `X-Real-IP`，生产 Web 进程设置了 `FEELCURVE_USAGE_PORT=3001`。直接打开本地静态页面不会上报到生产 API。
- **数据看起来比页面少**：检查统计明细的最早时间 `starts`。报表范围早于该时间时只显示可用部分。
- **如何清理过期明细**：先按[数据库维护](../backend/database.md)运行 `scripts/analytics-preflight.cjs` 核对表结构、汇总覆盖和待清理数量，再手动运行 `scripts/analytics-maintenance.cjs` 的 dry-run 或按部署手册安装 systemd timer 每天执行 `--prune --yes`。清理前会自动补齐每日汇总并核对覆盖，执行前先做在线备份。后台“系统设置”里的自动清理状态来自 API 环境变量 `ANALYTICS_MAINTENANCE_SCHEDULED`，只有部署时安装并启用了 timer 才应设为 `true`。

## 采集起点与跨分组计数

已有采集起点标记时，概览只统计所选区间与实际采集期的交集。如果上一周期早于采集起点，不提供该周期对比。趋势图仍保留选定日期，采集前的桶标为 `uncollected`，指标为 `null`。已经采集但没有事件的完整日期才可显示 0。

同一访客或会话可能出现在多个流量分组中。核对增长报表时，按对应日期的去重统计检查访客与会话，不能直接相加各分组的人数。可在 `packages/api/tests/admin-history-completeness.test.cjs` 和 `growth-reports.test.cjs` 查看采集起点与重叠分组的测试用例。

### 写入约束与性能取舍

[采集起点实现](../../packages/api/src/analytics/tracking-start.ts)中的 `markCollectionStart` 会在每次采集写入时先查 collection marker。查到后立即返回；只有数据库还没有 marker 时，才会并行检查历史表，并记下 `legacyPresent` 或首次 `startDay`，所以历史扫描只发生在尚未建立判定的首次写入，后面的写入只多一次存在性检查。这项检查放在写入路径，不放在服务启动时，是为了让新库的起点落在首次有效采集日，并让已有数据的旧库先完成历史判定。

排查统计问题时不要删除 marker、手工补写今天作为起点，也不要把部署日或服务启动日当作新库的采集起点。若要缓存“已经确认存在 marker”，需要同时处理数据库重置、旧库升级和多进程部署；没有实测的性能收益时，保留现有检查即可。
