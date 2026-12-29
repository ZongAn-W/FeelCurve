# 数据库与维护

[部署手册](../deploy/README.md) · [管理员手册](admin.md) · [数据流与统计链路](data-flow.md) · [HTTP 接口参考](api.md) · [本地启动 API](../packages/api/README.md)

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
| `McpCallEvent` | MCP 工具调用和协议事件 | 保存工具、客户端、成功与否、错误类别、耗时和动效维度 |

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

只执行当前库缺少的步骤。例如已经按新版 schema 建库，或已经执行过 `20261228_admin_analytics.sql` 的库，直接跳过对应文件。不要在现有生产库上重新执行会报“表或列已存在”的加列语句。执行前先停写或按下一节在线备份；把需要执行的文件放在同一个事务里，失败则回滚：

```sh
sqlite3 /opt/feelcurve-data/feelcurve.db
sqlite> BEGIN;
sqlite> .read packages/api/prisma/changes/20261228_admin_analytics.sql
sqlite> COMMIT;
sqlite> PRAGMA integrity_check;
```

在 SQLite 交互提示符中，`.read` 是 sqlite3 命令，`BEGIN`、`COMMIT` 和 `PRAGMA` 是 SQL。也可以把同样的内容写进脚本文件执行。执行后核对 `PRAGMA table_info(...)` 或后台是否正常。升级 API 后不需要运行 `db push` 以外的自动迁移，`package.json` 中的 `prisma:push` 是手动命令，`prisma:migrate` 用于本地开发，只在内网库或新库使用。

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

`UsageEvent`、`PageViewEvent`、`McpCallEvent` 和 `VisitSession` 用于后台明细与趋势。数据保留 90 天；超过 90 天的明细不会自动删除，需要在维护窗口手动运行脚本：

```sh
cd /opt/feelcurve-api
node scripts/analytics-maintenance.cjs
node scripts/analytics-maintenance.cjs --prune --yes
```

- 不带 `--prune` 时只输出 JSON 报告，包含北京时间计算出的截止日 `beijingDayCutoff`、保留天数、各表超过保留期的数量、当前总量和会被保留的汇总表。
- 只带 `--prune` 不带 `--yes` 会拒绝删除并以退出码 2 结束。
- `--prune --yes` 按每批 5000 行删除 `UsageEvent`、`PageViewEvent`、`McpCallEvent` 中 `day < 截止日` 的行，以及 `VisitSession` 中最后活动时间早于截止日起点的行。要控制 SQLite 写锁时长，不会一次删完。
- `PromptCopy`、`PromptCopyDay`、`PromptCopyWindow`、`McpPromptUse` 永远不会被这个脚本删除，原始和有效使用次数的累计值不受清理影响。
- 清理会让后台的明细趋势只覆盖剩余区间；明细事件减少后，后台计算出的历史总量 `legacy` 会相应变大，这部分就是已过保留期、只能从汇总还原的使用量。清理前先备份，执行后再看后台“系统状态”中的待清理数量是否归零。

脚本默认读取当前目录 `.env` 中的 `DATABASE_URL`，也可以用 `--db <sqlite 文件路径>` 指向其他库做演练。它需要 Prisma Client 已经生成。

## 管理员账号

管理员不能通过公开注册自动获得权限。用 `packages/api/scripts/admin-account.cjs` 创建或维护：

```sh
cd packages/api
node scripts/admin-account.cjs create --email admin@example.com --out /path/to/admin-credentials.json
node scripts/admin-account.cjs list
node scripts/admin-account.cjs reset-password --email admin@example.com --out /path/to/admin-credentials.json
node scripts/admin-account.cjs disable --email admin@example.com
node scripts/admin-account.cjs enable --email admin@example.com
node scripts/admin-account.cjs revoke-sessions --email admin@example.com
```

命令也接受 `--id <user id>` 指向已有账号。`create` 生成 32 位随机密码并用 bcrypt 保存；省略 `--email` 时会生成随机管理员邮箱。新密码只写入 `--out` 文件（权限 0600，所在目录权限 0700），或显式加 `--print-password` 输出到终端，不写日志。`--db <sqlite 文件>` 可以直接指向某个数据库文件。`reset-password`、`disable`、`enable`、`revoke-sessions` 都会撤销该账号的已有登录会话。管理员登录后还能在后台自行修改密码，操作说明见[管理员手册](admin.md)。

## 本地排查

```sh
cd packages/api
npx prisma studio
sqlite3 prisma/dev.db "SELECT count(*) FROM UsageEvent;"
```

本地默认数据库由 `packages/api/.env` 的 `DATABASE_URL` 决定。没有 `.env` 时接口无法启动。测试使用单独的数据库文件，不会写入生产库。不要在生产库上运行 `prisma db push --force-reset`、`prisma migrate reset` 或删除 `-journal`、`-wal`、`-shm` 文件；这些操作会丢失数据。遇到 `database is locked` 时先确认是否同时运行了多个 API 进程或长时间备份，按 SQLite 的并发限制排查，不要直接杀写进程后删除日志文件。
