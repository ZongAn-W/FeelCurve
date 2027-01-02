# HTTP 接口参考

[本地启动](../../packages/api/README.md) · [管理后台](../admin/admin.md) · [MCP 工具](../mcp/mcp-protocol.md) · [反向代理](../../deploy/README.md#路由分流)

站点使用 `https://feelcurve.com`。本地 Web 默认 `http://localhost:3000`，NestJS 默认 `http://localhost:3001`。表内使用完整路径。`:slug` 替换为动效标识，例如 `magnetic-button`。下文使用虚构数据，大对象只展示关键字段。

## Web 公开资源

| 请求 | 返回与用途 |
| --- | --- |
| `GET /api/health` | Web 返回 `200` 和 `{"status":"ok","timestamp":"2026-12-29T08:00:00.000Z","uptime":120}`，禁止缓存 |
| `GET /catalog.json` | 当前目录 v1。`effects[].links` 含 `preview`、`spec`、`prompt`。读取 API 目录快照（60 秒缓存并有目录标签失效，API 不可用时回退官方构建快照），响应 `max-age=0, must-revalidate` |
| `GET /effects/:slug/spec.json` | `200`，单项规格 v1，含参数、技术栈、语言、文件范围、依赖、7 条验收清单、提示词与实测状态 |
| `GET /effects/:slug/prompt.md` | `200`，同一组设置下的 `spec.prompt` 原文。两个单项接口对未发布动效返回 `404`，均设 `no-store` 和 `noindex` |
| `GET /mcp.md` | 中文安装说明，`?lang=en` 切换英文，`?setup=1` 只返回安装步骤 |
| `POST /mcp` | 无需登录的 Streamable HTTP，见[协议参考](../mcp/mcp-protocol.md) |
| `GET /api/effects/catalog` | API 的当前公开目录快照，带 ETag 和 304 复用，响应 `max-age=0, must-revalidate` |
| `GET /api/effects/recommendations` | 当前效果库推荐顺序；后台未自定义时沿用内置规则 |
| `GET /api/effects/catalog/:slug/package/:id`、`/api/effects/catalog/assets/:name` | 公开用户包文件与内容寻址的编译产物，缓存规则见[官方快照与渲染边界](../effects/official-snapshot.md#缓存与失效) |

目录、评分、推荐顺序、首页精选、版本上传与 CSV 导出的管理请求位于 `/api/admin/*`，都需要管理员会话；操作说明见[动效管理](../admin/catalog.md)和[管理员与统计](../admin/admin.md)。

示例路径为 `/effects/magnetic-button/spec.json?pull=32&glow=0&stack=vue&variant=full&lang=en`。参数范围从目录读取，布尔值用 `1` 或 `0`。省略时使用动效默认值和 `react/full/zh`。网页读取会规范化数字、忽略无关字段。不要把私有代码放入 URL。完整读取示例见 [README](../../README.md#编程助手读取动效)。

## NestJS 通用约定

- `GET /api/health` 直连 **3001** 时返回 `200 {"status":"ok"}`。它只说明进程有响应。另读 `GET /api/effects/usage` 检查数据库查询。
- 有正文时用 `Content-Type: application/json`。跨端口浏览器请求登录态时用 `credentials: "include"`，API 配置对应的 `CORS_ORIGIN`。第一方访问统计省略 Cookie。
- 先判断 HTTP 状态码，再读取 `message`。业务错误通常是字符串，DTO 校验错误可能是数组。例如 `{"statusCode":400,"message":["INVALID_EMAIL"],"error":"Bad Request"}`。直接抛出的 HTTP 错误也可能返回纯文本。
- 受保护接口检查 JWT、用户存在性和数据库中的 `sessionVersion`，无效时返回 `401 UNAUTHENTICATED`。管理员还需 `isAdmin=true`，普通用户收到 `403 ADMIN_REQUIRED`。公开的互动查询与复制统计只尝试从签名有效的 Cookie 取得用户 ID，不能用来判断登录或管理员权限。

## 注册、会话与 GitHub

[控制器](../../packages/api/src/auth/auth.controller.ts) · [字段校验](../../packages/api/src/auth/dto/) · [会话检查](../../packages/api/src/auth/session.ts)

| 请求 | 条件与输入示例 | 成功 | 常见错误 |
| --- | --- | --- | --- |
| `POST /api/auth/register/code` | 公开。`{"email":"dev@example.com"}` | `200 {"ok":true}`，发送注册验证码 | `400 INVALID_EMAIL`，`429 CODE_TOO_FREQUENT / CODE_RATE_LIMITED` |
| `POST /api/auth/register` | 公开。`{"email":"dev@example.com","password":"LocalExample123!","name":"Lin","code":"123456"}` | `201`，返回用户并登录 | `400 INVALID_EMAIL / WEAK_PASSWORD / PASSWORD_TOO_LONG / NAME_TOO_LONG / CODE_INVALID / CODE_EXPIRED`，`409 EMAIL_TAKEN` |
| `POST /api/auth/login` | 公开。`{"email":"dev@example.com","password":"LocalExample123!"}` | `200`，返回用户并登录 | `401 INVALID_CREDENTIALS`，`429 TOO_MANY_ATTEMPTS` |
| `POST /api/auth/password/forgot` | 公开。`{"email":"dev@example.com"}` | `200 {"ok":true}`，发送重置密码验证码 | `400 INVALID_EMAIL`，`429 CODE_TOO_FREQUENT / CODE_RATE_LIMITED` |
| `POST /api/auth/password/reset` | 公开。`{"email":"dev@example.com","code":"123456","newPassword":"NewLocalExample456!"}` | `200 {"ok":true}`，更新密码并撤销旧会话 | `400 CODE_INVALID / CODE_EXPIRED / WEAK_PASSWORD / PASSWORD_TOO_LONG`，`429 CODE_TOO_MANY_ATTEMPTS` |
| `GET /api/auth/me` | 登录，无正文 | `200`，返回用户 | `401` |
| `POST /api/auth/password` | 登录。`{"currentPassword":"LocalExample123!","newPassword":"NewLocalExample456!"}` | `200`，会话版本加一，返回用户并设置新 Cookie | `400 PASSWORD_NOT_SET` 或新密码校验失败，`401 INVALID_CURRENT_PASSWORD` 或会话失效 |
| `POST /api/auth/logout` | 无需登录，无正文 | `200 {"ok":true}`，清除当前浏览器的 Cookie | 不增加会话版本 |
| `PATCH /api/auth/profile` | 登录。`{"name":"Lin"}` 或 `{"name":null}` | `200`，返回用户；空昵称保存为 `null` | `400 NAME_TOO_LONG`，`401` |
| `POST /api/auth/avatar` | 登录。`{"image":"data:image/jpeg;base64,..."}` | `200`，返回用户 | `400 AVATAR_INVALID_TYPE / AVATAR_TOO_LARGE / AVATAR_INVALID`，`401` |
| `DELETE /api/auth/avatar` | 登录，无正文 | `200`，返回用户，`avatarUrl` 为 `null` | `401` |
| `POST /api/auth/logout-others` | 登录，无正文 | `200`，会话版本加一，返回用户并重签当前 Cookie | `401` |
| `POST /api/auth/email/code` | 登录。`{"email":"new@example.com","currentPassword":"LocalExample123!"}`，密码账号需当前密码 | `200 {"ok":true}`，向新邮箱发送验证码 | `400 CURRENT_PASSWORD_REQUIRED / EMAIL_UNCHANGED`，`401 INVALID_CURRENT_PASSWORD`，`409 EMAIL_TAKEN`，`429 CODE_TOO_FREQUENT / CODE_RATE_LIMITED` |
| `POST /api/auth/email` | 登录。`{"email":"new@example.com","code":"123456","currentPassword":"LocalExample123!"}`，密码账号需当前密码 | `200`，返回用户，会话版本加一，重签 Cookie，并向旧邮箱发送提醒邮件 | `400 CODE_INVALID / CODE_EXPIRED / EMAIL_UNCHANGED`，`401 INVALID_CURRENT_PASSWORD`，`409 EMAIL_TAKEN`，`429 CODE_TOO_MANY_ATTEMPTS` |
| `POST /api/auth/delete/code` | 登录。密码账号需 `{"currentPassword":"LocalExample123!"}` | `200 {"ok":true}`，向当前邮箱发送注销验证码 | `400 CURRENT_PASSWORD_REQUIRED`，`401 INVALID_CURRENT_PASSWORD`，`429` |
| `POST /api/auth/delete` | 登录。`{"code":"123456","currentPassword":"LocalExample123!"}`，密码账号需当前密码 | `200 {"ok":true}`，删除账号并清除 Cookie | `400 CODE_INVALID / CODE_EXPIRED`，`401 INVALID_CURRENT_PASSWORD`，`429 CODE_TOO_MANY_ATTEMPTS` |
| `GET /api/auth/github` | 浏览器导航，可带 `?next=/favorites` | `302` 到 GitHub 授权页 | 未配置时转到 `/login?error=github_config` |
| `GET /api/auth/github/link` | 登录，可带 `?next=/account` | `302` 到 GitHub 授权页，用于绑定到当前账号 | 已绑定转到 `/account?error=github_already_linked`，未配置转到 `/account?error=github_config` |
| `GET /api/auth/github/callback` | GitHub 回传 `code` 与 `state` 或 `error` | `302` 回站内目标，写入会话 | 跳转到登录页，错误参数为 `github_denied`、`github_state`、`github_email`、`github_linked` 或 `github_failed` |

邮箱去首尾空格并转小写。注册、重置密码和修改密码的新密码均为 12–72 个字符，可选 `name` 去首尾空格后最多 50 个字符。修改密码时当前密码最多 200 个字符。注册只创建普通用户。GitHub 登录需要经 GitHub 验证的邮箱，优先按 GitHub ID 查找，随后可与同邮箱账号关联。状态 Cookie `fc_github_state` 只用于 `/api/auth`，有效期 10 分钟。

头像接口只接受 `data:image/png|jpeg|webp;base64,...`，解码后不超过 64KB。网页端会先在浏览器裁剪为 192×192 并压缩为 JPEG。换绑邮箱和注销账号的验证码 10 分钟内有效，60 秒内不能重发，同一邮箱每小时最多发送 5 次，单个验证码最多校验 5 次；服务端只保存验证码的哈希。退出其他设备和换绑邮箱都会提升会话版本，使其他设备或浏览器中的旧 Cookie 失效，当前请求会获得新 Cookie。

注册、登录、修改密码与查询当前用户均返回以下结构。`name` 和 `avatarUrl` 可为 `null`。JWT 通过 `Set-Cookie` 写入 `fc_session`，`HttpOnly`、`SameSite=Lax`、`Path=/`，有效期 7 天，生产模式启用 `Secure`。

```json
{"user":{"id":"example-user","email":"dev@example.com","name":"Lin","avatarUrl":null,"hasPassword":true,"github":false,"isAdmin":false}}
```

[登录失败限流](../../packages/api/src/auth/login-throttle.ts)在单个 API 进程内计数。15 分钟内同一来源地址和邮箱组合失败 5 次、同一邮箱失败 20 次或同一地址失败 30 次，随后阻止登录 15 分钟。收到 `429` 时按 `Retry-After` 给出的秒数等待。成功会清除该次登录匹配的计数。重启清空计数，多实例不共享。注册和 OAuth 不使用这个限流器。

## 收藏与点赞

[互动服务](../../packages/api/src/reactions/reactions.service.ts)检查 slug 格式和长度，最长 80 个字符，用单个连字符分隔小写字母或数字段。格式错误返回 `400 INVALID_EFFECT_SLUG`。选择动效时先从公开目录取得 slug，互动接口本身只检查格式。

| 请求 | 权限 | 成功响应 |
| --- | --- | --- |
| `GET /api/effects/:slug/reactions` | 公开 | `200`，返回下方互动状态。游客两个个人状态均为 `false` |
| `PUT /api/effects/:slug/favorite` | 登录 | `200`，收藏后的互动状态 |
| `DELETE /api/effects/:slug/favorite` | 登录 | `200`，取消收藏后的互动状态 |
| `PUT /api/effects/:slug/like` | 登录 | `200`，点赞后的互动状态 |
| `DELETE /api/effects/:slug/like` | 登录 | `200`，取消点赞后的互动状态 |
| `GET /api/me/favorites` | 登录 | `200 {"slugs":["magnetic-button"]}`，最近收藏在前 |
| `GET /api/me/likes` | 登录 | `200 {"slugs":["magnetic-button"]}`，最近点赞在前 |

写入无需正文。重复设置或取消同一状态按幂等处理，不要求客户端先查询。多个请求同时新增同一收藏或点赞时，数据库唯一约束只保留一条记录，其余请求按已存在处理并返回当前状态；并发取消同一状态也不会重复处理。只有实际新增或删除记录的请求写入增长事件。两个列表接口只返回当前账号的 slug，不含已下架或仅存在于前端的无效动效，客户端按返回顺序渲染。登录用户收藏后的响应示例为

```json
{"slug":"magnetic-button","favoriteCount":1,"likeCount":0,"favorited":true,"liked":false}
```

## 提示词使用次数

[统计服务](../../packages/api/src/copies/copies.service.ts)按 [API 目录](../../packages/api/src/copies/catalog.ts)校验已发布的 slug。以下请求均可匿名访问，GET 禁止缓存。

| 请求 | 成功响应示例 |
| --- | --- |
| `GET /api/effects/usage` | `200 {"counts":{"magnetic-button":5},"web":{"magnetic-button":3},"mcp":{"magnetic-button":2}}` |
| `GET /api/effects/copies` | `200 {"counts":{"magnetic-button":3}}`，仅网页有效复制 |
| `GET /api/effects/:slug/copies` | `200 {"slug":"magnetic-button","count":3}` |
| `POST /api/effects/:slug/copies` | 复制成功后上报，`200`，与单项 GET 相同，返回当前网页有效总数 |

`counts` 和 `web` 覆盖全部已发布动效，`mcp` 缺少的键按 0 处理。上报请求示例为

```json
{"stack":"react","variant":"full","lang":"zh","requestId":"ef8a5d68-3811-4673-a81c-8c1b32ffa560","browserId":"6df6fb73-cfde-470c-abcd-15d285a12218","surface":"effect_desktop"}
```

- 必填 `stack` 取 `auto/react/vanilla/gsap/vue`，`variant` 取 `full/compact/retrofit`，`lang` 取 `zh/en`，`requestId` 每次新操作生成 UUID v4。`browserId` 可选，使用独立的浏览器 UUID v4。
- 可选 `surface` 为 `hero`、`library_card`、`effect_desktop`、`effect_mobile`、`prompt_panel` 或 `other`。多余字段或格式错误返回 `400 INVALID_PROMPT_COPY`，未知动效返回 `400 INVALID_EFFECT_SLUG`。
- 单进程每个地址在 60 秒窗口内最多提交 30 次，超限返回 `429 COPY_RATE_LIMIT`。窗口内同一地址、slug 与请求编号复用写入结果。公开计数另按 [5 分钟规则](../admin/admin.md#如何理解使用次数)去重，成功响应不保证总数增加。

## 页面访问和停留

[访问统计服务](../../packages/api/src/analytics/analytics.service.ts)只接受下列字段。请求无需登录。路径从 `/` 开始，最多 180 个字符，不带查询串和片段。编号均为 UUID v4。示例只用于本地测试库。

| 请求 | 必填 | 可选 | 限制 |
| --- | --- | --- | --- |
| `POST /api/analytics/pageview` | `eventId, visitorId, sessionId, path` | `prevPath, referrerHost, width, notFound, locale, viewportClass, utmSource, utmMedium, utmCampaign, clickIdType` | Content-Length 最多 2048 字节，每地址每分钟 180 次 |
| `POST /api/analytics/heartbeat` | `eventId, sessionId, path, deltaMs` | 无 | Content-Length 最多 1024 字节，每地址每分钟 150 次 |
| `POST /api/analytics/events` | `eventId, visitorId, sessionId, name` | `pagePath, slug, target, surface, method, resultCount, position, locale` | Content-Length 最多 2048 字节，每地址每分钟 240 次 |

```json
{"eventId":"b345ef1a-f983-496f-848d-8313535287c6","visitorId":"3d218e6e-1d16-432c-9233-b7935f4acab4","sessionId":"80072f1d-8fb7-43fa-992d-b348d8fe21ea","path":"/effects","prevPath":"/","width":1280}
```

```json
{"eventId":"ec95357d-e2b5-4c39-a9b6-2a1578481c4a","sessionId":"80072f1d-8fb7-43fa-992d-b348d8fe21ea","path":"/effects","deltaMs":15000}
```

`deltaMs` 允许 0–120000，单次最多计入 30000ms。`locale` 取 `zh` 或 `en`，`viewportClass` 取 `mobile`、`tablet` 或 `desktop`，`clickIdType` 只接受 `gclid`、`fbclid`、`msclkid`、`ttclid` 或 `other`，不接受广告点击编号本身。首次提交的来源参数写入首访归因，同一访客后续访问复用首次归因。正常返回 `202 {"ok":true}`，排除路径或自动化访问可能附带 `ignored:true`，重复访问事件可返回 `duplicate:true`。`202` 不保证新增明细。格式错误返回 `400 INVALID_ANALYTICS_EVENT`、`INVALID_ANALYTICS_HEARTBEAT` 或 `INVALID_GROWTH_EVENT`。限流或队列繁忙返回 `429 ANALYTICS_RATE_LIMIT` 或 `ANALYTICS_BUSY`。

`POST /api/analytics/events` 只接受白名单交互事件：`cta_click`、`search_result_click`、`copy_link`、`export`、`auth_prompt`、`login_start`、`register_start`。`search_result_click` 需要 `slug`、非负整数 `resultCount` 和正整数 `position`，不接收搜索词；`export` 的 `method` 取 `markdown`、`json`、`code` 或 `link`。请求可以带登录 Cookie，服务端会补充账号标记，但浏览器不能提交账号标记或任何未列出的字段。成功返回 `202 {"ok":true}`，同一 `eventId` 重放返回 `duplicate:true`。

## 内部统计上报

这两个接口只供本机 Web 进程调用，用于记录 MCP 提示词复制和 MCP 工具调用。浏览器、第三方客户端和跨站请求都不应访问。API 只接受来自回环地址 `::1`、`127.0.0.1` 或 `::ffff:127.0.0.1` 的连接，且必须带 `X-Feelcurve-Source: mcp`。`mcp-usage` 还拒绝带 `Origin`、`X-Real-IP`、`X-Forwarded-For` 或 `Forwarded` 的请求；`mcp-events` 允许可选的 `X-Real-IP` 用于解析地区，拒绝带 `Origin`、`X-Forwarded-For` 或 `Forwarded` 的请求。任一条件不满足返回 `403`。生产环境通过[路由分流](../../deploy/README.md#路由分流)把 `/api/internal/` 留在本机，不对外转发。

| 请求 | 用途 | 成功 | 常见错误 |
| --- | --- | --- | --- |
| `POST /api/internal/mcp-usage` | Web 把 MCP 提示词复制计数转发给 API | `204`，无正文 | `400 INVALID_MCP_USAGE`，`429 USAGE_BUSY` |
| `POST /api/internal/mcp-events` | Web 批量转发 MCP 工具和协议调用事件 | `202 {"ok":true}` | `400 INVALID_MCP_EVENT` |

`mcp-usage` 的请求体必须正好包含以下 6 个字段。`slug` 必须是已发布动效，`stack` 取 `auto/react/vanilla/gsap/vue`，`variant` 取 `full/compact/retrofit`，`lang` 取 `zh/en`，`client` 取 `codex/cursor/claude/other/unknown`，`address` 是合法 IP。成功上报写入 `McpPromptUse` 和一条来源为 `mcp` 的使用明细。同一 `slug`、客户端和地址按[5 分钟规则](../admin/admin.md#如何理解使用次数)去重，因此 `204` 不保证有效计数增加。单进程同时有 64 条待写上报时返回 `429 USAGE_BUSY`。

```json
{"slug":"magnetic-button","stack":"react","variant":"full","lang":"zh","client":"codex","address":"203.0.113.10"}
```

`mcp-events` 的请求体只能包含 `events` 数组，单次 1 到 64 条。每条事件是一个对象，键不能有多余项。

- `kind` 为 `protocol` 时，`method` 取 `initialize`、`tools_list` 或 `other`，`client` 同上，`success` 是可选布尔值，`durationMs` 是可选数字，超出 0 到 60000 的范围时按 `null` 记录。只有 `initialize` 允许带 `clientVersion`，格式同下；其他协议方法带该字段会被记为 `null`。
- `kind` 为 `tool` 时，`tool` 取 `search_effects`、`get_effect` 或 `get_effect_prompt`，`client` 同上，`success` 必填，`errorCategory` 在失败时取 `invalid_input`、`not_found`、`unknown_tool` 或 `internal`，其他值记为 `internal`。`durationMs` 超过 60000 时截为 60000。`slug`、`stack`、`variant`、`lang` 只有在取值合法时保留，否则记为 `null`。`resultCount` 仅对成功的 `search_effects` 生效，取 0 到 1000000 的整数，其他情况记为 `null`；`clientVersion` 来自当次请求的客户端信息，只在字符串符合字母数字与 `._+-` 且不超过 32 个字符时保留，否则记为 `null`。

```json
{"events":[{"kind":"tool","tool":"search_effects","client":"codex","success":true,"durationMs":840,"clientVersion":"0.46.0"},{"kind":"protocol","method":"initialize","client":"cursor","success":true,"clientVersion":"0.46.0"}]}
```

事件只记录工具名、客户端类别、客户端版本、搜索结果数量、耗时、成功状态、归一化错误类别、动效标识和参数枚举，不保存查询词、提示词、代码、会话、路径、令牌或原始 IP。`mcp-usage` 根据请求体中的 `address` 解析地区，`mcp-events` 根据可选的 `X-Real-IP` 解析地区；两者都只保存解析后的地区字段。写入队列已满或数据库写入失败时遥测会被跳过，不影响 MCP 协议响应。
