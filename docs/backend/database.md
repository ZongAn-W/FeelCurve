# 数据库与维护

[部署手册](../../deploy/README.md) · [管理员手册](../admin/admin.md) · [数据流与统计链路](../architecture/data-flow.md) · [HTTP 接口参考](api.md) · [本地启动 API](../../packages/api/README.md)

后端使用 SQLite 和 Prisma 6，数据模型在 `packages/api/prisma/schema.prisma`。账号、收藏、点赞、使用次数和第一方统计都在同一个文件中。生产库位于 `/opt/feelcurve-data/feelcurve.db`，目录权限 700、文件权限 600，由 API 进程读写；Web 进程不直接访问数据库。

## 表结构

| 表 | 用途 | 关键约束 |
| --- | --- | --- |
| `User` | 登录账号。邮箱密码或 GitHub 登录，可绑定到同一账号 | `email`、`githubId` 唯一；`password` 可为空；`isAdmin` 默认 false；`sessionVersion` 用于撤销会话 |
| `Effect` | 早期用户投稿表，保留与用户的关系 | `slug` 唯一。动效主体已经改由前端注册表定义 |
| `EffectFavorite`、`EffectLike` | 收藏和点赞 | `(userId, slug)` 唯一；用户删除时级联删除 |
| `PromptCopy` | 按动效、技术栈、变体、语言的网页提示词累计次数 | 四列联合主键；`count` 是原始次数，`effectiveCount` 是新规则下的有效次数 |
| `PromptCopyDay` | 旧版按日去重标记，只用于回溯和回退，不再写入 | `(day, marker)` 联合主键 |
| `PromptCopyWindow` | 当前五分钟去重标记，网页复制和 MCP 获取共用结构 | `marker` 主键，`claimedAt` 有索引；`unclaimed` 标记失败或释放的占位 |
| `McpPromptUse` | 按动效、技术栈、变体、语言、客户端类别的 MCP 成功获取累计次数 | 五列联合主键；同样分 `count` 和 `effectiveCount` |
| `UsageEvent` | 提示词使用明细，含网页和 MCP | `eventId` 唯一；按时间、动效、日期来源、有效状态、地区、客户端建索引 |
| `PageViewEvent` | 第一方页面访问明细 | `eventId` 唯一；保存匿名访客标记、会话、来源域名和聚合后的设备信息 |
| `VisitSession` | 按 30 分钟无活动切分的访问会话 | 保存入口、退出、PV、有效停留和渠道、地区 |
| `McpCallEvent` | MCP 工具调用和协议事件 | 保存工具、客户端、客户端版本、成功与否、错误类别、耗时、动效维度和成功搜索的结果数量 |
| `VisitorAttribution`、`UserAttribution` | 首次访问与注册归因 | 保存匿名访客或账号标记、落地页、渠道、清洗后的活动参数和广告点击类型；明细保留 90 天 |
| `GrowthEvent`、`AccountEvent` | 增长交互与账号事件明细 | 保存白名单事件、受控枚举、标准化失败类别和匿名标记；明细保留 90 天 |
| `DailyMetric` | 长期匿名每日汇总 | 按日、维度组合去重，保存流量、渠道、活动、落地页、页面、动效、注册、激活和留存计数 |
| `EmailCode` | 注册、找回密码、换绑邮箱和注销账号的验证码 | `(email, purpose)` 联合主键；只保存验证码哈希、过期时间、尝试次数和发送窗口 |
| `EffectRecommendation` | 后台自定义的效果库推荐顺序 | 单行配置，保存 slug 顺序和更新时间 |
| `CatalogItem`、`CatalogPackage`、`CatalogEvent`、`CatalogLayout` | 官方与用户动效目录、版本包、操作记录、首页精选布局 | `CatalogItem.slug` 唯一；包文件按摘要内容寻址；原始提交和来源字段由服务端维护 |
| `Work` | 作品主记录，`kind` 为 `preset` 或 `collection`，`visibility` 为 `private`、`unlisted` 或 `public` | `ownerId` 级联删除；`revision` 做条件更新；`moderation` 默认 `ok`；保存 `publishedVersionId`、`firstPublishedAt` 与管理状态；公开读取还要求对应有效分发；索引覆盖本人列表和公开列表 |
| `WorkVersion` | 不可变版本，保存标题、描述、标签、许可、来源与创建时间 | `(workId, number)` 唯一；`sourceVersionId`、`rootRef`、`sourceLicenseRef` 记录改编关系；随作品级联删除 |
| `PresetSettings` | 一个预设版本的完整设置 | 与 `WorkVersion` 一对一；保存目录 `slug`、`specRef`、`runtimeRef`、参数 JSON、栈、变体和语言 |
| `CollectionEntry` | 合集版本的固定条目、排序、场景和设置快照 | `(collectionVersionId, entryKey)`、`(collectionVersionId, targetKey)`、`(collectionVersionId, position)` 分别唯一；目标预设或版本删除时引用置空并保留快照 |
| `PrivateNote` | 合集的仅本人备注 | `(ownerId, workId, entryKey)` 唯一；随用户或作品级联删除 |
| `AssetIdempotency` | 24 小时提交标识与首次响应 | `(userId, action, key)` 唯一；保存请求摘要、状态码、响应 JSON、资源 ID 与过期时间；随用户级联删除 |
| `CreatorProfile` | 用户主动开通的公开主页 | `userId`、`handle` 唯一；`handle` 归一化为小写；`status` 为 `active` 或 `closed`；保存显示名、简介、头像引用、静态封面、HTTPS 链接和修订号；随用户级联删除 |
| `Distribution` | 公开分发历史，记录作品与指定公开版本 | `workId`、`versionId` 级联删除；`active`、`publishedAt`、`endedAt` 表示当前与历史分发；读取时还要求 `Work.publishedVersionId` 指向当前版本 |
| `ShareGrant` | 仅链接分享能力记录 | 只保存令牌的 SHA-256 摘要（`tokenDigest` 唯一）；保存固定版本、`expiresAt`、`revokedAt`、最近解析时间；随作品或版本级联删除 |
| `ShareEntry` | 仅链接合集中的逐项授权 | `(shareId, entryKey)` 唯一；保存 `approvedVersionId` 和单项撤销时间；随分享级联删除 |
| `Report` | 公开作品举报 | `receiptNo` 唯一；保存举报人、目标作品与版本、类别、说明、状态与处理结果；举报人和作品删除时级联清理；公开与作者接口不返回举报人身份 |
| `WorkAppeal` | 作者对隐藏或冻结作品的申诉 | 保存作品、作者、申诉说明、状态、处理说明与时间；随作品或作者级联删除 |
| `ModerationLog` | 管理员隐藏、冻结、恢复、申诉与驳回的审计记录 | 随作品级联删除；记录动作、理由、管理员 ID、可选举报 ID 与 JSON 详情 |

第一方统计不保存原始 IP、完整 User-Agent、完整客户端标识、MCP 查询文本、提示词内容或账号 ID。地区由受信任代理传入的 `X-Real-IP` 经离线库解析，库中只有解析后的地区。网页使用事件用 HMAC 后的匿名标记表示游客，登录用户用服务端派生的标记，二者都不能直接还原用户身份。

## 首次建库与结构升级

仓库没有使用 `prisma migrate` 生成的迁移历史，部署说明一直用 `npx prisma db push` 同步结构，再以 `prisma/changes/*.sql` 保存对线上已有的 SQLite 库的增量变更。SQL 文件只增加列、表或索引，不删除或改写已有行。

首次建库：

```sh
cd packages/api
npm install
npx prisma generate
# 在 .env 中设置 DATABASE_URL，例如 file:./dev.db
npx prisma db push
```

已有生产库升级时，先确认当前结构，再按时间顺序执行缺少的变更文件：

| 文件 | 内容 | 引入版本 |
| --- | --- | --- |
| `20261227_prompt_copy.sql` | 新建 `PromptCopy` | 网页提示词复制统计 |
| `20261228_daily_copies.sql` | 为 `PromptCopy` 增加 `effectiveCount`，新建 `PromptCopyDay` | 旧版每日去重 |
| `20261228_mcp_usage.sql` | 新建 `McpPromptUse` | MCP 使用统计 |
| `20261228_admin_analytics.sql` | 新建 `UsageEvent`、`PageViewEvent`、`VisitSession`、`McpCallEvent`，为 `User` 增加 `isAdmin`、`sessionVersion`、`lastLoginAt` | 后台与第一方统计 |
| `20261229_copy_window.sql` | 新建 `PromptCopyWindow` | 五分钟去重 |
| `20261229_email_codes.sql` | 新建 `EmailCode` | 邮箱验证码 |
| `20261230_growth_analytics.sql` | 为 `UsageEvent`、`PageViewEvent`、`VisitSession` 增加归因与匿名标记字段，新建 `VisitorAttribution`、`UserAttribution`、`GrowthEvent`、`AccountEvent`、`DailyMetric` | 增长统计与长期汇总 |
| `20261230_mcp_search_telemetry.sql` | 为 `McpCallEvent` 增加 `resultCount`、`clientVersion` | MCP 搜索漏斗与客户端版本 |
| `20270101_catalog.sql` | 新建 `CatalogItem`、`CatalogPackage`、`CatalogEvent`、`CatalogLayout` | 官方目录、用户包与首页精选 |
| `20270101_effect_recommendations.sql` | 新建 `EffectRecommendation` | 后台自定义效果库推荐顺序 |
| `20270102_effect_origin.sql` | 为 `CatalogItem`、`CatalogPackage` 增加来源，为包增加运行时、静态文件摘要与体积、封面状态和索引 | 双轨渲染、内容寻址公开文件和运行时版本 |
| `20270102_user_assets.sql` | 新建 `Work`、`WorkVersion`、`PresetSettings`、`CollectionEntry`、`PrivateNote`、`AssetIdempotency` | M1 私人预设、不可变版本、有序合集、备注和幂等 |
| `20270103_identity_sharing_community.sql` | 为 `Work` 增加管理状态与首发时间，为 `WorkVersion` 增加来源许可，新建 `CreatorProfile`、`Distribution`、`ShareGrant`、`ShareEntry`、`Report`、`WorkAppeal`、`ModerationLog` 及索引 | M2 公开主页、三档可见性、仅链接分享、改编来源和基础治理 |

只执行当前库缺少的步骤。例如已经按新版 schema 建库，或已经执行过 `20261228_admin_analytics.sql` 的库，直接跳过对应文件。不要在现有生产库上重新执行会报“表或列已存在”的加列语句。执行前先停写或按下一节在线备份；把需要执行的文件放在同一个事务里，失败则回滚：

```sh
sqlite3 /opt/feelcurve-data/feelcurve.db
sqlite> BEGIN;
sqlite> .read packages/api/prisma/changes/20261228_admin_analytics.sql
sqlite> COMMIT;
sqlite> PRAGMA integrity_check;
```

在 SQLite 交互提示符中，`.read` 是 sqlite3 命令，`BEGIN`、`COMMIT` 和 `PRAGMA` 是 SQL。也可以把同样的内容写进脚本文件执行。执行后核对 `PRAGMA table_info(...)` 或后台是否正常。升级 API 后不需要运行 `db push` 以外的自动迁移，`package.json` 中的 `prisma:push` 是手动命令，`prisma:migrate` 用于本地开发，只在内网库或新库使用。

### 20270102 双轨字段迁移

先备份 SQLite 和 `CATALOG_DIR`，停止写入后执行一次 `20270102_effect_origin.sql`。脚本只增加列和索引，不删除记录：

- `CatalogItem.origin` 默认 `user`，再按 `builtin = 1` 把原有官方条目设为 `official`。原有 201 个官方条目、11 条历史退役记录、档案号、评分、收藏、推荐和首页精选保持不变。
- `CatalogPackage.origin` 默认 `user`，迁移包的 `actor = 'catalog-migration'` 设为 `official`。普通上传包保持 `user`。
- `CatalogPackage.runtimeVersion` 默认 `legacy-1`，旧包继续使用发布时的兼容运行时。新字段 `jsDigest`、`cssDigest`、`jsBytes`、`cssBytes`、`coverDigest` 和 `coverStatus` 允许为空，缺少静态文件的旧包在第一次读取或重新发布时补写。

`20270102_effect_origin.sql` 只能执行一次，重复执行会让 `ALTER TABLE` 报列已存在；`init-catalog.cjs` 会先检查新增列是否齐全，避免重复应用。新库可以直接用 schema 建立。当前双轨浏览器验收使用 `verify-catalog.mjs` 和 `verify-architecture.mjs`，环境与步骤见[验收说明](../operations/verification.md#官方直出与用户沙箱验收)。

新增官方快照条目不需要改表。已有目录通过 `init-catalog.cjs --sync-official=<slug>` 增量补入，已有条目和档案号保持不变，操作步骤见[动效管理](../admin/catalog.md#已有目录新增官方快照条目)。

### 20270102 私人资产迁移

在停写并备份 SQLite 后，对已有库执行一次 `20270102_user_assets.sql`。脚本只新增表与索引，不改写 `User`、`Effect`、`EffectFavorite`、`EffectLike`、`CatalogItem` 或统计表，也不为旧账号创建公开主页或猜测作者。自动回归会分别在新库和旧库副本上执行，比较新表的列、默认值、唯一索引与外键动作，并核对旧用户、历史投稿、收藏、点赞和时间戳保持不变。测试脚本见[验收说明](../operations/verification.md#m1-私人资产生命周期验收)。

- 外键开启时，删除账号会级联删除该账号的作品、版本、设置、合集条目、备注和幂等记录；其他账号的数据保留。旧收藏与点赞继续走原表，不受资产写入影响。
- 删除预设时服务先清空所有合集中该预设的 `targetWorkId` 与 `targetPresetVersionId`，再删除作品；条目保留 `entryKey`、`targetKey`、场景、备注和 `settingsSnapshot`，读取时标记 `available=false`、`unavailableReason=PRESET_DELETED`，后续保存可用 `placeholder` 原样保留。删除合集会级联删除自己的版本、条目和备注，但不会删除预设或收藏。
- 回退顺序是先恢复上一版 API，再恢复升级前备份；旧版 API 会忽略新表，通常无需删除新表。若必须丢弃 M1 数据，只能在停写并保留备份后手动删除 `AssetIdempotency`、`PrivateNote`、`CollectionEntry`、`PresetSettings`、`WorkVersion`、`Work`；不要删除旧收藏、点赞、目录或账号表。回退到不认识新表的旧 API 前要暂停账号注销或保留 M1 API 处理注销联动。

回退顺序是先恢复上一版 API，再备份当前库，最后按需执行 `20270102_effect_origin.rollback.sql`。回滚 SQL 只删除本迁移新增的列和索引，不删除目录记录、包归档或公开静态文件。旧版 API 会忽略新增列，通常不需要执行回滚 SQL。已经写入内容寻址文件的包，在回退后可能无法由旧版 API 记录引用；文件本身保留，重新升级或从归档恢复时可以复用。

### 20270103 公开身份、分享与治理迁移

在停写并备份 SQLite 后，对已有 M1 库执行一次 `20270103_identity_sharing_community.sql`。脚本只增加列、索引和新表，不改写 M1 已交付的 `20270102_user_assets.sql`，也不改写 `User`、`Effect`、收藏、点赞、目录或统计表。旧账号不会自动获得公开主页，旧作品保持原有 `visibility`（M1 默认 `private`），新增的 `moderation` 取默认值 `ok`，`firstPublishedAt`、`moderationReason`、`moderationBy` 和 `WorkVersion.sourceLicenseRef` 为空。`CREATE TABLE IF NOT EXISTS` 可以安全跳过已存在的表，但 `ALTER TABLE ... ADD COLUMN` 不能重复执行，所以整个文件只执行一次；新库直接按 schema 建立即可。自动回归会在 M1 结构副本上执行该脚本，比较 M2 表、列、默认值、索引和外键动作，并核对旧用户、作品、版本、条目、备注和收藏保持不变，见[验收说明](../operations/verification.md#m2-公开身份分享与改编验收)。

- 外键开启时，删除作品会级联删除它的 `Distribution`、`ShareGrant`、`ShareEntry`、`Report`、`WorkAppeal` 和 `ModerationLog`；其他用户合集条目保留 `settingsSnapshot`、场景和 `entryKey`，但 `targetWorkId` 与 `targetPresetVersionId` 置空，读取时按不可用占位处理，公开与分享视图直接过滤该条目。删除账号会级联删除主页、自己作品的分发与分享、自己提交的举报和申诉；其他账号的作品和收藏保留。
- 管理隐藏不删除版本或草稿。隐藏会把 `moderation` 设为 `hidden`、作品改回 `private`、清空 `publishedVersionId`、停用分发并撤销分享；`restore` 只恢复 `moderation=ok`，不会重新发布或恢复旧分享。`freezeDerivatives` 沿 `WorkVersion.sourceVersionId` 递归把仍正常的衍生作品设为 `frozen` 并撤销其分发与分享，每个衍生作品单独记录处置日志，管理员可以分别恢复。
- `ShareGrant.tokenDigest` 是令牌的唯一持久化形式，没有令牌原文列。`AssetIdempotency` 不保存任何分享令牌或摘要；仅链接合集的 `ShareEntry.approvedVersionId` 固定创建时批准的版本，后续草稿和轮换不会改变已批准版本。
- 回退顺序是先恢复上一版 API，再恢复升级前备份。旧版 API 会忽略新表和新增列，通常无需删除结构；但旧版不认识 M2 的权限状态，回退期间应暂停发布、分享和管理员处置，并保留 M2 API 或先关闭 `FEATURE_SHARING`、`FEATURE_COMMUNITY`。若要丢弃 M2 数据，只能在停写并保留备份后，先删除 `ShareEntry`、`ShareGrant`、`Distribution`、`Report`、`WorkAppeal`、`ModerationLog`、`CreatorProfile`，再按需删除 `Work` 与 `WorkVersion` 的 M2 新增列；不要删除 M1 的私人作品、版本、合集、备注和收藏。

## 备份、恢复和回退

SQLite 使用在线备份接口可以在 API 运行时获得一致快照。不要直接复制可能正在被写入的数据库文件，也不要只用 `cp` 代替。

```sh
mkdir -p /opt/feelcurve-data/backups
sqlite3 /opt/feelcurve-data/feelcurve.db ".backup '/opt/feelcurve-data/backups/feelcurve-$(date +%Y%m%d-%H%M%S).db'"
sqlite3 /opt/feelcurve-data/backups/<备份文件>.db "PRAGMA integrity_check;"
```

完整性检查应返回 `ok`。新版本上线前的发布清单要求先备份。恢复时先停 API，保留当前库的副本，把选定的备份文件放回 `DATABASE_URL` 指向的位置，确认目录和文件权限仍为 700 / 600 后启动 API。不要删除新版本创建的表来“降级结构”：回退 API 目录时保留新增的表和列，旧版代码会忽略它们。若需要回到没有统计表的版本，只能停 API 后恢复备份并切回旧版本。

备份目录只给运行账号和运维账号读取，不要把 `.db`、`.env` 或导出文件放进 Web 的 `.next` 或公网目录。

## 清理 90 天前的明细

`UsageEvent`、`PageViewEvent`、`McpCallEvent`、`VisitSession`，以及增长统计使用的 `VisitorAttribution`、`UserAttribution`、`AccountEvent` 和 `GrowthEvent` 用于后台明细与短期趋势。数据保留 90 天。维护脚本可以手动执行，也可以按[部署手册](../../deploy/README.md#统计维护与上线预检)安装 systemd timer 每天执行。以下命令在 `feelcurve-api` 的 PM2 实际工作目录运行，切换 API 目录后用 `pm2 show feelcurve-api` 的 `exec cwd` 确认当前路径。上线前后先运行只读预检：

```sh
cd "<API 工作目录>"
node scripts/analytics-preflight.cjs
```

预检核对 SQLite 完整性、必需表与字段、最近 90 天每日汇总覆盖和待清理数量，并提示缺少 `ANALYTICS_SALT` 或 `FEELCURVE_USAGE_PORT`。它只读数据库，任一项检查失败时退出码为 1。检查备份时可以跳过每日汇总覆盖检查。

```sh
node scripts/analytics-preflight.cjs --db=/opt/feelcurve-data/backup.db --skip-rollup-coverage
node scripts/analytics-maintenance.cjs --db=/opt/feelcurve-data/backup.db
```

先确认两个只读报告中的 `databaseFile` 都是预期数据库的绝对路径。预检、维护与管理员脚本均支持 `--db=<文件>` 和 `--db <文件>`，文件必须已存在。命令行相对路径从当前目录计算，`DATABASE_URL` 的相对路径从 API 的 `prisma/` 目录计算。显式指定的文件优先，其次是环境变量和当前目录的 `.env`。参数缺值、重复或无法识别时脚本直接报错。

手动维护前先完成在线备份，更新完整的 `scripts/` 目录（含 `database-cli.cjs`），并用同一版本的 API 源码重新构建 `dist/`。以下命令使用配置中的数据库。

```sh
cd "<API 工作目录>"
node scripts/analytics-maintenance.cjs
node scripts/analytics-maintenance.cjs --rollup
node scripts/analytics-maintenance.cjs --prune --yes
```

- 不带操作参数时只输出 JSON 报告，包含目标库、截止日 `beijingDayCutoff`、保留天数、各表过期数量、当前总量、保留的汇总表和最近 90 天每日汇总覆盖。报告同时记录开始时间、结束时间、耗时和模式。保留期按北京时间计算，包含今天和此前 89 个自然日，截止日当天的明细仍保留。
- 只带 `--prune` 不带 `--yes` 会拒绝删除并以退出码 2 结束。
- `--rollup` 只重算最近 90 天的 `DailyMetric`，不删除明细。`--prune --yes` 先汇总最近 90 天及尚有过期明细的历史时段，核对每日汇总完成标记、观察日期和到期注册分组人数。检查失败时保留明细。请分开运行两种模式。
- 清理按每批最多 5,000 行进行。`UsageEvent`、`PageViewEvent`、`McpCallEvent`、`AccountEvent`、`GrowthEvent` 按事件日期判断是否早于截止日，`VisitSession` 按最后活动时间判断，`VisitorAttribution` 和 `UserAttribution` 分别按首次访问日期和注册日期判断。
- 激活与回访按注册日汇总，注册归因到期后，后续活动日期的重算会保留这些结果。此前已丢失的明细不能靠重算补回。若怀疑历史数据有缺失，先用独立备份对照，避免直接覆盖当前库。
- `--rollup` 与 `--prune --yes` 会在数据库旁的 `<库文件>.analytics-maintenance.lock`（或环境变量 `ANALYTICS_MAINTENANCE_LOCK` 指定的路径）加独占锁，同一时间只允许一个维护任务写入。已有任务运行时退出码为 3；异常中断留下的过期锁会在下次运行时自动清理。只读报告不获取写锁。
- 清理保留 `PromptCopy`、`PromptCopyDay`、`PromptCopyWindow`、`McpPromptUse` 和 `DailyMetric`。清理成功后在 `DailyMetric` 记录本次完成时间和删除总行数 `removedTotal`。同一天多次执行以最后一次成功记录为准。
- 清理会让后台的明细趋势只覆盖剩余区间；明细事件减少后，后台计算出的历史总量 `legacy` 会相应变大，这部分就是已过保留期、只能从汇总还原的使用量。清理前先备份，执行后再看后台“系统状态”中的待清理数量是否归零。

脚本需要已生成的 Prisma Client。失败时退出码为 1，锁定冲突为 3，缺少 `--yes` 为 2。systemd 单元在 `deploy/feelcurve-analytics-maintenance.service` 和 `deploy/feelcurve-analytics-maintenance.timer`，安装后把 API 的 `ANALYTICS_MAINTENANCE_SCHEDULED` 设为 `true`，后台才会显示已配置定时维护。这个变量只影响显示，执行结果请查看最近一次成功清理时间和服务日志。

## 管理员账号

管理员不能通过公开注册自动获得权限。用 `packages/api/scripts/admin-account.cjs` 创建或维护：

```sh
cd packages/api
node scripts/admin-account.cjs create --email admin@example.com --out /path/to/admin-credentials.json
node scripts/admin-account.cjs list
node scripts/admin-account.cjs reset-password --email admin@example.com --out /path/to/admin-reset.json
node scripts/admin-account.cjs disable --email admin@example.com
node scripts/admin-account.cjs enable --email admin@example.com
node scripts/admin-account.cjs revoke-sessions --email admin@example.com
```

命令也接受 `--id <user id>` 指向已有账号。`create` 生成 32 位随机密码并用 bcrypt 保存，省略 `--email` 时会生成随机管理员邮箱。创建或重置时，`--out` 必须指向私有目录中的新文件（文件权限 0600，新建目录权限 0700）。文件已存在或无法写入时不会提交账号变更。只有显式改用 `--print-password` 才会输出到终端。两种输出方式只能选一种。`reset-password`、`disable`、`enable`、`revoke-sessions` 都会撤销该账号的已有登录会话。管理员登录后还能在后台自行修改密码，操作说明见[管理员手册](../admin/admin.md)。

## 本地排查

```sh
cd packages/api
npx prisma studio
sqlite3 prisma/dev.db "SELECT count(*) FROM UsageEvent;"
```

本地默认数据库由 `packages/api/.env` 的 `DATABASE_URL` 决定。没有 `.env` 时接口无法启动。测试使用单独的数据库文件，不会写入生产库。不要在生产库上运行 `prisma db push --force-reset`、`prisma migrate reset` 或删除 `-journal`、`-wal`、`-shm` 文件；这些操作会丢失数据。遇到 `database is locked` 时先确认是否同时运行了多个 API 进程或长时间备份，按 SQLite 的并发限制排查，不要直接杀写进程后删除日志文件。
