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

## 私人预设与合集（M1）

[资产服务](../../packages/api/src/assets/assets.service.ts) · [规格校验](../../packages/api/src/assets/assets.validation.ts) · [增量 SQL](../../packages/api/prisma/changes/20270102_user_assets.sql)

该模块只在 `FEATURE_ASSETS` 开启时可用，默认开启；设为 `false`、`off` 或 `0` 后，`/api/assets/specs/*` 与全部 `/api/me/*` 资产接口返回 `403 ASSETS_DISABLED`，Web 入口同步隐藏。`GET /api/assets/config` 始终公开，M2 起返回 `{"assets":true,"sharing":true,"community":true}`，三个开关分别为 `FEATURE_ASSETS`、`FEATURE_SHARING`、`FEATURE_COMMUNITY`，默认都为开启。关闭开关不影响动效库、游客调参、收藏、点赞、公开复制统计和公共 MCP。

私人资产接口都需要登录，只返回当前账号的数据。其他账号的 ID、版本、备注和写入一律返回 `404 WORK_UNAVAILABLE`，不透露对象是否存在。成功和错误响应都带 `Cache-Control: private, no-store, max-age=0`、`Pragma: no-cache`、`Vary: Cookie`、`X-Robots-Tag: noindex, nofollow, noarchive` 和 `X-Content-Type-Options: nosniff`。`/me` 页面排除第一方页面访问统计，也不加载 Umami。

| 请求 | 用途 | 成功 |
| --- | --- | --- |
| `GET /api/assets/config` | 公开功能开关 | `200 {"assets":true,"sharing":true,"community":true}` |
| `GET /api/assets/specs/:slug` | 当前可保存的动效规格、`specRef`、`runtimeRef` 和完整参数定义 | `200 {"slug","specRef","runtimeRef","params"}`；下架返回 `404 EFFECT_UNAVAILABLE` |
| `GET /api/me/works?kind=&cursor=&limit=` | 本人作品列表，默认 20 条、上限 50，时间与 ID 稳定游标 | `200 {"items":[],"nextCursor":null}` |
| `GET /api/me/works/:id` | 本人预设或合集详情 | `200`，预设含版本快照和 `currentTarget`，合集含当前有序条目、备注和版本摘要 |
| `GET /api/me/works/:id/versions`、`/versions/:versionId` | 本人版本历史及指定旧版 | `200` |
| `GET /api/me/works/:id/impact` | 删除影响确认 | `200 {"workId","kind","revision","title","affectedCollections":[],"sharedLinks":[]}` |
| `DELETE /api/me/works/:id?expectedRevision=` | 条件删除预设或合集 | `200 {"ok":true}` |
| `GET /api/me/presets`、`GET /api/me/collections` | 按类型列本人作品 | 同 `/me/works` 列表 |
| `POST /api/me/presets` | 新建私密预设，可带 `addTo` 原子加入合集 | `201`，见下例 |
| `GET /api/me/presets/:id`、`GET /api/me/collections/:id` | 本人详情别名 | `200` |
| `POST /api/me/presets/:id/versions` | 追加不可变版本 | `201 {"id","revision","versionId","versionNumber"}` |
| `POST /api/me/presets/:id/versions/:versionId/restore` | 复制指定旧版为新版本 | `201`，旧记录不改写 |
| `POST /api/me/presets/:id/copies` | 另存为独立私密预设 | `201`，含 `sourceId`、`sourceVersionId` |
| `POST /api/me/collections` | 新建私密合集，条目可空，最多 100 项 | `201` |
| `POST /api/me/collections/:id/versions` | 整批保存元数据和有序条目 | `201`，新版本包含完整条目快照 |
| `POST /api/me/collections/:id/entries` | 向当前合集追加一个动效默认项或指定预设版本 | `201`，含 `entry.entryKey` |
| `PUT /api/me/works/:id/notes/:entryKey` | 写入或更新仅自己可见的备注，正文最多 2000 字符；空字符串等同删除 | `200 {"entryKey","text","updatedAt"}` |
| `DELETE /api/me/works/:id/notes/:entryKey`、`GET /api/me/works/:id/notes` | 删除或列出本人备注 | `200` |

`POST /api/me/presets`、追加版本、恢复、另存、新建合集、追加合集版本、追加条目和 `addTo` 都必须携带 `Idempotency-Key`（1–128 个可见 ASCII 字符）。同一账号、动作、键和相同内容在 24 小时内重放首次 `201` 响应；相同键换内容返回 `409 IDEMPOTENCY_CONFLICT`。并发双击只生成一份作品。缺失键返回 `400 IDEMPOTENCY_KEY_REQUIRED`。

新建预设必须提交完整设置，服务端按当前目录规格重新校验目标、参数键集合、数值范围、步长、布尔类型、技术栈、变体和语言：

```json
{
  "title": "后台 · 轻吸附",
  "description": "后台按钮的轻量吸附",
  "tags": ["后台", "按钮"],
  "target": { "kind": "catalog", "slug": "magnetic-button", "specRef": "spec_..." },
  "params": { "radius": 140, "pull": 8, "stiffness": 260, "damping": 20, "scale": 1.03, "glow": false },
  "stack": "vue",
  "variant": "compact",
  "promptLang": "zh",
  "addTo": { "collectionId": "col_...", "expectedRevision": 4 }
}
```

成功响应示例：`{"id":"pre_...","kind":"preset","visibility":"private","revision":1,"versionId":"ver_...","versionNumber":1,"collection":{"id":"col_...","revision":5,"entryKey":"ent_..."}}`。`addTo` 在同一个事务内检查合集归属、修订号和 100 项上限，再创建预设与合集新版本；合集冲突返回 `409 {"statusCode":409,"message":"REVISION_CONFLICT","resource":"collection","currentRevision":5}`，不会残留孤立预设。`specRef` 与当前规格不一致返回 `409 SPEC_CHANGED` 和 `currentSpecRef`；字段、范围、步长或完整性错误返回 `400 INVALID_SETTINGS` 和逐项 `issues`（含旧值和建议值），不会静默截断、补键或删除旧键。

修改预设与合集要传 `expectedRevision`。修订号落后返回 `409 REVISION_CONFLICT` 和当前修订号，不创建新版本。版本记录、标题、描述、标签与完整设置不可变；追加、另存和恢复都产生新记录。合集条目固定选择时的设置快照：`target.kind` 为 `effect` 时使用该动效默认参数，为 `preset` 时保存指定的 `presetId` 和 `versionId`。同一合集版本内相同对象和相同版本只能出现一次，重复返回 `409 DUPLICATE_ENTRY`；同一预设的不同版本可并列。顺序更新整批提交，条目位置从 0 连续排列，`entryKey` 跨版本稳定，因此备注、场景和后续授权可以跟随条目。合集最多 100 项，超限返回 `409 COLLECTION_LIMIT`。

读合集时，条目 `target.presetVersionNumber`、`latestPresetVersion` 和 `updateAvailable` 只用于本人界面提示，正文 `settings` 始终是固定快照。删除预设前先查 `/impact`，删除请求带确认时的 `expectedRevision`；删除会清掉预设、版本和幂等记录，并把所有合集版本中指向它的条目改为不可用占位（保留 `settings` 快照、`targetKey` 和 `entryKey`，`available=false`、`unavailableReason=PRESET_DELETED`），不会删除合集、其他预设或收藏。后续保存合集时，这些原样保留的占位以 `{"kind":"placeholder"}` 提交；接口会核对它确实对应现有版本中已失效的条目，不能用来绕过规格校验。删除合集只删除合集及其条目版本和备注，不动其引用的预设、收藏和点赞。注销账号由数据库外键级联删除该账号全部私人作品、版本、设置、条目、备注和幂等记录，其他账号不受影响。

`/assets/specs/:slug` 的 `specRef` 由当前参数结构（键、类型、范围、步长）规范化计算，标签、文案或默认值单独变化不改变它；`runtimeRef` 标识当前官方实现或已发布用户包。目录初始化后以已发布条目为准；同 slug 替换实现或改变参数结构会得到不同 `specRef`，读取旧预设时 `currentTarget` 返回当前规格，恢复旧版本或追加版本会返回 `SPEC_CHANGED` 或 `INVALID_SETTINGS`，由工作台展示新旧值并要求确认修复。目标下架后 `currentTarget.available=false`，旧快照仍可读，但追加、恢复和新建会被拒绝。

## 公开身份、分享与改编（M2）

[主页服务](../../packages/api/src/community/profiles.service.ts) · [分发与分享](../../packages/api/src/community/distribution.service.ts) · [公开投影](../../packages/api/src/community/community-access.service.ts) · [治理服务](../../packages/api/src/community/community.service.ts) · [增量 SQL](../../packages/api/prisma/changes/20270103_identity_sharing_community.sql)

`FEATURE_SHARING` 控制公开主页、主页资料保存与仅链接分享；关闭时 `/api/profiles/:handle` 返回 `404 PROFILE_UNAVAILABLE`，保存资料、重新开启主页、创建分享和轮换分享返回 `403 SHARING_DISABLED`。本人仍可读取自己的资料并关闭主页。`FEATURE_COMMUNITY` 控制公开发布、公开列表/详情、公开复制、举报和社区治理写操作；关闭时公开列表为空、公开详情与复制返回 `404 WORK_UNAVAILABLE`、发布返回 `403 COMMUNITY_DISABLED`，已有数据保留。关闭开关不会删除已有分发、分享或治理记录；Web 入口按开关隐藏。M1 的 `FEATURE_ASSETS` 行为保持不变。

M2 的本人接口和公开读取接口都返回 `Cache-Control: private, no-store, max-age=0`、`Pragma: no-cache`、`Vary: Cookie` 和 `X-Robots-Tag: noindex, nofollow, noarchive`。公开资料、公开作品、公开列表和分享视图使用独立字段白名单：不包含邮箱、用户 ID、登录方式、GitHub 绑定状态或管理员标记；不包含私人备注、条目内部目标 ID、分享令牌摘要或其他用户的私有数据。失效、未发布、被隐藏或被冻结的内容统一返回 `404 WORK_UNAVAILABLE`，不透露存在性或作者身份。公开作品和公开列表读取只返回当前公开版本，不存在按版本 ID 公开读取旧版本的接口。

### 公开身份与个人主页

| 请求 | 用途 | 成功与限制 |
| --- | --- | --- |
| `GET /api/me/profile` | 读取本人主页资料、状态、修订号、公开作品数和有效分享数；未开通时 `profile` 为 `null` | `200 {"profile":null}` 或 `{"profile":{...}}` |
| `PUT /api/me/profile` | 首次开通或保存资料；旧账号默认没有主页 | `200`；首次需要 `handle`，已有主页需要 `expectedRevision`；`handle` 首次归一化为小写后不可修改 |
| `GET /api/me/profile/impact` | 关闭主页前列出会撤回的公开作品、仅链接作品和有效分享数量与最早到期时间 | `200`；没有主页返回 `404 PROFILE_UNAVAILABLE` |
| `POST /api/me/profile/close` | 关闭主页，正文必须 `{"expectedRevision":n,"confirm":true}` | `200`；同步撤回公开作品、停止仅链接作品，撤销全部分享与公开分发，保留私人资产 |
| `POST /api/me/profile/reopen` | 重新开启主页，正文 `{"expectedRevision":n}` | `200`；不会自动重发作品或恢复旧链接 |
| `GET /api/profiles/:handle` | 访客读取已开通主页 | `200`；包含 `handle`、`displayName`、`bio`、`avatarUrl`、`coverKey`、`links`、`workCount`、`works`；未开通或已关闭返回 `404 PROFILE_UNAVAILABLE` |

`handle` 去掉开头 `@` 后转小写，要求 3–24 位、首位英文字母、其余为小写字母、数字或下划线。`admin`、`official`、`support`、`feelcurve`、`api` 等保留名返回 `409 HANDLE_RESERVED`；格式错误返回 `400 HANDLE_INVALID`；同一用户名并发抢注由数据库唯一索引保证只有一人成功，其余返回 `409 HANDLE_TAKEN`；已有主页后修改用户名返回 `409 HANDLE_IMMUTABLE`。资料冲突返回 `409 REVISION_CONFLICT` 和 `currentRevision`，保留原表单内容。外部链接只接受 `https://`，其他字段和长度按 [校验规则](../../packages/api/src/community/community.validation.ts)。静态封面 `coverKey` 为 `none`、`aurora`、`dune`、`grid` 或 `ink`；头像只能复用账号头像地址，不接收新图片上传。

关闭主页对公开与仅链接作品执行 `visibility = private`、清空 `publishedVersionId` 并递增修订号；草稿版本保留。重新开启只恢复主页资料，不重新发布作品，也不恢复旧分享。

### 发布、撤回、版本与许可

| 请求 | 用途 | 成功与限制 |
| --- | --- | --- |
| `GET /api/me/works/:id/publish-preview?versionId=` | 返回发布检查结果、阻断原因、来源链、当前草稿与公开版本信息 | `200`；`blockers` 可为 `PROFILE_REQUIRED`、`MODERATION_BLOCKED`、`TARGET_UNAVAILABLE`、`INVALID_SETTINGS`、`EMPTY_COLLECTION`、`NON_PUBLIC_ENTRIES`（带 `entryKey` 和位置） |
| `POST /api/me/works/:id/publish` | 发布指定版本；必须带 `Idempotency-Key` | `201`；正文 `expectedRevision`、`versionId`（可省略，默认当前草稿）、`licenseRef`、`confirm:true`、可选 `changeNote` |
| `POST /api/me/works/:id/withdraw` | 撤回当前公开版本，正文 `expectedRevision` | `200`；作品回到私密，公开指针清空，草稿保留；非公开返回 `409 NOT_PUBLISHED` |

`licenseRef` 只有两档：`all-rights-reserved`（保留所有权利，不能在站内另存或改编）和 `fc-remix-attribution`（允许站内改编，需保留来源署名）。首发默认不自动授予改编。`publish` 会重新校验主页状态、作品归属、修订号、目标动效规格、合集每个条目都在当前版本可公开、管理限制和来源改动说明；`sourceVersionId` 非空的改编或复制版本必须提供 `changeNote`，否则返回 `400 CHANGE_NOTE_REQUIRED`。发布只更新 `publishedVersionId` 并新建 `Distribution`；普通编辑只写草稿，不改变当前公开版本。公开预设的旧版本不能按版本 ID 直接读取，作者重新发布才会切换公开版本。发布和撤回都会撤销该作品当前所有仅链接分享。`publish` 的重放返回首次结果，不会重复创建分发记录。

### 仅链接分享

| 请求 | 用途 | 成功与限制 |
| --- | --- | --- |
| `GET /api/me/works/:id/shares` | 列出本人作品的分享记录，不返回令牌或摘要；无有效且未过期链接的仅链接作品会回到私密 | `200 {"visibility","revision","items":[...]}` |
| `POST /api/me/works/:id/shares` | 创建指向指定固定版本的链接，正文 `expiresInDays`（1、7、30，默认 7）、可选 `versionId`、可选 `entryKeys` | `201`，响应包含 `path:"/s#<token>"` 和 `token`，仅此一次；公开作品返回 `409 WORK_IS_PUBLIC` |
| `POST /api/me/shares/:id/rotate` | 轮换令牌，可选 `expiresInDays` | `200`，返回新令牌一次；旧链接立即失效；已撤销返回 `409 SHARE_REVOKED` |
| `DELETE /api/me/shares/:id` | 撤销整条分享 | `200`；最后一条有效分享撤销或过期后作品回到私密 |
| `DELETE /api/me/shares/:id/entries/:entryKey` | 撤销某条分享中的单项授权，其他项和链接本身保留 | `200`；条目不存在返回 `404 SHARE_ENTRY_UNAVAILABLE` |
| `POST /api/shares/resolve` | 匿名解析分享令牌，正文 `{"token":"..."}` | `200`，只返回 `mode`、`kind`、标题、描述、标签、版本号、到期时间、`canCopyPrompt`、`canSaveToSpace:false`、`canRemix:false` 及白名单设置或条目；失效统一 `404 WORK_UNAVAILABLE` |

分享固定到创建时的 `versionId`，不会跟随最新草稿。令牌是 32 字节随机值，数据库只保存 SHA-256 摘要；创建和轮换是唯一返回原文的响应，列表、幂等记录、日志、统计、回跳和公开预览都不保存令牌。分享接口不套用 `AssetIdempotency`，同一个 `Idempotency-Key` 不会重放令牌。仅链接合集的 `entryKeys` 只能勾选作者自己的预设固定版本；未勾选的私密预设不会进入响应，分享人仍是唯一能读取预设详情、备注和后续版本的人。访客使用登录会话不能扩大分享权限，不能站内另存或改编。有效期到期或令牌轮换后，旧链接只返回通用不可用说明；页面不加载 Umami 或第一方访问统计。

公开投影中，合集条目只包含仍有效的当前公开来源；某个条目失去公开资格、被删除或被冻结时，会从公开视图和分享视图中过滤，条目的标题、设置快照和封面不会外泄。公开合集的计数、公开主页作品数和列表使用过滤后的结果。

### 公开读取、复制与改编

| 请求 | 用途 | 成功与限制 |
| --- | --- | --- |
| `GET /api/works?kind=&cursor=&limit=` | 最小公开列表，按首次公开时间和 ID 倒序，`kind` 为 `preset` 或 `collection`，`limit` 默认 20、最大 50 | `200 {"items":[...],"nextCursor":...}`；只列当前公开、无管理限制且首发的记录 |
| `GET /api/works/:id` | 公开作品详情，只返回当前公开版本、许可、来源链和有效设置 | `200`；未公开、隐藏、冻结或撤回返回 `404 WORK_UNAVAILABLE` |
| `POST /api/works/:id/copies` | 登录用户复制公开作品；必须带 `Idempotency-Key` | `201`；预设要求来源 `remixAllowed=true`（`all-rights-reserved` 返回 `403 REMIX_NOT_ALLOWED`）；合集始终允许复制，只复制仍有效的公开条目、顺序和来源引用，不含私人备注 |
| `POST /api/works/:id/reports` | 登录用户举报公开作品 | `201 {"id","receiptNo","status":"open","createdAt"}`；类别为 `copyright`、`impersonation`、`spam`、`illegal` 或 `broken`，`details` 最多 2000 字；举报人身份不出现在公开或作者接口 |
| `GET /api/me/reports` | 本人提交过的举报与受理编号、处理状态 | `200`，不含举报人身份字段 |

预设的改编副本会记录 `sourceVersionId`、`rootRef`、`sourceLicenseRef`，并在首次公开时要求改动说明；原作者更新不会修改副本。原作者撤回或注销后，副本可继续使用其独立设置，来源链返回 `{"available":false}`，不显示原作品标题、作者或版本内容。复制公开合集生成的私密合集保留合集来源和每个条目的来源版本引用；对他人公开预设的引用只在该版本仍为公开当前版时有效，失效后条目按不可用处理。

### 举报、申诉与管理员治理

管理员接口都需要管理员登录，并在每次请求重新核对账号的 `isAdmin`。列表不返回举报人邮箱、昵称或 ID。

| 请求 | 用途 | 成功与限制 |
| --- | --- | --- |
| `GET /api/admin/community/reports?status=&cursor=&limit=` | 举报队列，`status` 为 `open`、`resolved`、`dismissed` 或 `all` | `200`；可翻页；不含举报人身份 |
| `POST /api/admin/community/reports/:id/resolve` | 处理举报，正文 `action` 为 `hide` 或 `dismiss`，必填 `reason`，`hide` 可选 `freezeDerivatives` | `200`；隐藏会停用公开分发、清空公开指针和 `publishedVersionId` 并撤销分享；不自动恢复 |
| `POST /api/admin/community/works/:id/moderate` | 直接隐藏或恢复作品，正文 `action` 为 `hide` 或 `restore`，必填 `reason` | `200`；`restore` 只把 `moderation` 恢复为 `ok`，不会重新公开或恢复分享 |
| `GET /api/admin/community/appeals?status=&cursor=&limit=` | 作者申诉队列，`status` 为 `open`、`accepted`、`rejected` 或 `all` | `200`；返回作品状态、原因和作者申诉文本，不返回作者邮箱或其他私人资料 |
| `POST /api/admin/community/appeals/:id/resolve` | 处理申诉，正文 `action` 为 `accept` 或 `reject`，必填 `note` | `200`；通过只解除限制，作者仍需主动重新发布 |
| `GET /api/admin/community/logs?workId=&cursor=&limit=` | 管理员处置审计记录 | `200`；记录动作、理由、经办管理员、目标作品与可选举报 ID；可重试、可追溯 |

被隐藏或冻结的作品会立即从公开详情、公开列表和主页作品列表中消失，并撤销其分发和分享；冻结衍生会沿 `WorkVersion.sourceVersionId` 递归限制由该作品衍生的其他作品，逐个记录日志，管理员可以分别恢复。公开作品的管理状态 `moderation` 取 `ok`、`hidden` 或 `frozen`；作者接口返回 `moderationReason`，只有作者本人可通过 `POST /api/me/works/:id/appeals` 提交一条待处理申诉，已有待处理申诉返回 `409 APPEAL_PENDING`，作品未受限制返回 `409 NOT_RESTRICTED`。作者可通过 `GET /api/me/works/:id/appeals` 查看自己的申诉历史与处理说明。

注销账号由数据库外键级联删除主页、公开作品与版本、分发、分享、举报和申诉，并撤销其所有会话；其他账号的独立副本保留，引用了被删除作品的合集条目变为不可用占位，公开视图与分享视图不再返回旧标题或设置。管理证据的最短保留期和上线条件仍在隐私说明中列为待定，不将其视为已定政策。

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
