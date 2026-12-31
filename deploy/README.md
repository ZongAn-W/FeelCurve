# Ubuntu 服务器部署

当前同时部署前端展示站与登录 API，访问地址为 https://feelcurve.com（HTTP 自动跳转到 HTTPS）。Web 运行在 127.0.0.1:3000，API 运行在 127.0.0.1:3001；账号数据保存在独立目录 `/opt/feelcurve-data/feelcurve.db`。

## 路由分流

Nginx 按路径把请求分给两个进程，其他请求交给 Next.js：

| 路径 | 去向 | 说明 |
| --- | --- | --- |
| `/api/auth/` | `127.0.0.1:3001` | 注册、登录、会话、GitHub OAuth、改密码 |
| `/api/effects/` | `127.0.0.1:3001` | 收藏、点赞和提示词使用次数 |
| `/api/admin/` | `127.0.0.1:3001` | 管理员接口，由 API 校验权限 |
| `/api/analytics/` | `127.0.0.1:3001` | 第一方页面访问和停留事件 |
| `/api/internal/` | `127.0.0.1:3001`，仅本机 | Web 服务端上报统计；公网不转发并拒绝外部来源 |
| `/api/health`、`/mcp`、页面与静态资源 | `127.0.0.1:3000` | Next.js 健康检查、MCP 入口和站点 |

所有转发到 3001 的 location 都要覆盖 `X-Real-IP $remote_addr`；`/api/internal/` 只接受回环地址直连。`/mcp` 需要关闭代理缓存与流式缓冲，并允许至少 64 KiB 请求体。仓库里的 `feelcurve.nginx.conf` 是首次部署的 HTTP 模板，线上 HTTPS 配置已经包含登录、收藏和后台路由，修改前先备份并执行 `nginx -t`。完整的请求头与证书说明见[部署与运维](README.md)。

## 提示词使用统计

公开的 `GET /api/effects/usage` 按动效返回网页复制 `web`、MCP 获取 `mcp` 和两者之和 `counts`。MCP 没有记录的动效按零次计算。原 `/copies` 接口只统计网页复制，旧的 `sort=copies` 链接仍有效，新的排序使用 `sort=uses`。

在已部署网页复制统计的数据库上，先通过 SQLite 在线备份并检查备份完整性，再执行 `packages/api/prisma/changes/20261228_mcp_usage.sql`。只添加 McpPromptUse 表，保留原始和有效复制数。先更新 API 并检查 usage，再更新 Web。回退时先切回 Web 再切回 API，保留新表。

Web 仅在设置 `FEELCURVE_USAGE_PORT` 时，才会在成功返回提示词后向本机 API 上报一次。PM2 设置为 3001。Next 必须仅监听回环地址，前置代理必须覆盖 X-Real-IP，禁止向公网转发 `/api/internal/`。服务仅接受本机直连的内部请求。按动效、出口 IP 和客户端类别生成 5 分钟去重标记，和网页分开去重。类别取自客户端声明或 User-Agent，无法识别时归入 other。来源不代表已验证的客户端身份。统计表不保存原始 IP、完整客户端标识、查询或提示词。McpPromptUse.count 为实际收到的次数，effectiveCount 为去重后的次数。上报失败不重试。

## 提示词复制统计

原有 SQLite 库由 Prisma db push 管理。先用 SQLite 在线备份接口备份生产库，确认备份的 integrity_check 返回 ok。在独立的 API 发布目录运行 prisma generate 和 npm run build。没有 PromptCopy 表时先执行 prisma/changes/20261227_prompt_copy.sql。已有 PromptCopy 表但没有 effectiveCount 字段时，在同一事务内执行 prisma/changes/20261228_daily_copies.sql。还没有 PromptCopyWindow 表时，在同一事务内执行 prisma/changes/20261229_copy_window.sql。已按新版 schema 建库的环境跳过这些步骤。不要重置数据库。

先切换 API，确认 GET /api/effects/copies 返回全部在线动效，旧版登录、收藏、点赞仍可用，再运行 Web 发布脚本。Nginx 将 /api/effects/ 转发至 3001，并覆盖 X-Real-IP。回滚时先还原 Web，再还原 API 目录，保留新增表和其余数据。

PromptCopy.count 保留历史数据，继续累计通过校验的实际复制次数。历史数据无法识别用户，公开的 effectiveCount 从新规则上线时起累计。同一动效在 5 分钟内只计一次，归入窗口内第一次有效复制的技术栈、版本和语言。登录后以服务端会话为准，游客以浏览器本地随机编号为准。缺少两种标识的旧客户端只记实际次数。

PromptCopyWindow 按动效、身份和来源生成临时标记，记录最近计入时间，并在后续写入时清理超过 5 分钟的记录。PromptCopyDay 保留历史当日标记，不再参与新计数。5 分钟内游客转登录会沿用这台浏览器已计入的游客记录。登录后的复制会刷新浏览器标记，退出后 5 分钟内不会再次计入游客。清除本地数据、换浏览器或超过 5 分钟后再次复制可能让游客重复计入。单进程内每个 IP 每分钟最多提交 30 次，同一请求编号在写入期间复用结果。服务重启会重置限流窗口，数据库里的 5 分钟标记仍有效。新增动效时同步更新 packages/api/src/copies/catalog.ts 并先发布 API。

## 管理员后台与第一方统计

后台地址为 `/admin`，复用现有邮箱登录；未登录跳转到 `/login?next=/admin`，普通账号访问时显示无访问权限。权限来自 `User.isAdmin`，每个 `/api/admin/*` 请求都由 API 校验会话版本和数据库中的管理员标记。管理员账号只能用服务器上的脚本创建，仓库没有公开的管理员注册接口。

1. 先在线备份 SQLite 并执行 `PRAGMA integrity_check`，保存到 `/opt/feelcurve-data/` 下独立的备份文件。
2. 在独立的 API 发布目录安装依赖、执行 `npx prisma generate` 与 `npm run build`。对生产库在事务中执行 `packages/api/prisma/changes/20261228_admin_analytics.sql`；该迁移只新增列、表和索引，不修改 `PromptCopy`、`PromptCopyDay`、`McpPromptUse` 的已有行。回退 API 目录时保留新表和新列。
3. 重启 `feelcurve-api`。在 Nginx 的 HTTPS server 中为 `/api/admin/` 与 `/api/analytics/` 增加转发到 `127.0.0.1:3001` 的 location，保留 `X-Real-IP $remote_addr`；`/api/internal/` 不对外转发。修改后执行 `nginx -t` 再 reload，并保留配置备份。
4. 更新 Web 并确认 `feelcurve-web` 的环境变量 `FEELCURVE_USAGE_PORT=3001`。MCP 协议调用、工具调用和页面访问分别上报到本机 API；上报失败不会影响页面、复制和 MCP 响应。
5. 在 API 目录运行 `node scripts/admin-account.cjs create --email <独立登录邮箱> --out <仅当前用户可读的新文件>` 创建独立管理员。脚本生成 32 位随机密码，用 bcrypt 12 轮保存。凭据文件权限为 0600，新建目录为 0700。`reset-password --email <邮箱> --out <新文件>` 重置密码并撤销旧会话。脚本不会覆盖已有文件。`disable` 和 `enable` 撤销或恢复管理员权限，`list` 只列出管理员账号。不要把凭据文件放进 Web 目录、发布包或 Git。
6. 管理员可在后台“系统设置”修改密码；修改后会话版本加一，其他浏览器里的旧会话立即失效。

明细统计从迁移执行后收到的第一条事件开始，开始时间显示在后台概览与系统设置。更早的总量仍从 `PromptCopy` 与 `McpPromptUse` 读取，按总量减明细得到历史汇总；后台不会为历史总量生成事件，也不会把它们平摊到日期或地区。

页面访问由第一方脚本记录，排除 `/admin`、API、静态资源、健康检查、自动测试和自动化客户端；MCP 协议请求只进入 MCP 调用统计。PV 按页面首次加载、刷新、客户端路由切换与前进后退计数，查询参数变化不计为新访问。UV 使用浏览器本地随机编号经服务端 HMAC 生成的匿名标记，按日期范围去重，不能把每日 UV 相加。会话按 30 分钟无活动切分，有效停留时长按前台可见时间的心跳累加，单次心跳最多计入 30 秒。

地区由 `ip2region` 离线库在 API 进程内换算，只使用 Nginx 传入的可信 `X-Real-IP`；私网、回环、保留地址和无法识别的前缀记为未知。统计表不保存原始 IP、完整 User-Agent 或带查询参数的来源地址。ip2region 数据随 npm 包发布，商用前需按项目方当前许可条款确认授权范围；离线库只适合近似省级和主要城市判断。

明细按北京时间保留今天和此前 89 个自然日。`node scripts/analytics-maintenance.cjs` 只输出报告。加 `--prune --yes` 才会在补齐每日汇总、核对日期覆盖和到期注册分组人数后分批清理过期明细。清理保留 `PromptCopy`、`PromptCopyDay`、`PromptCopyWindow`、`McpPromptUse` 和每日汇总。后台分别显示定时任务配置与最近一次清理成功的时间。

### 统计维护与上线预检

发布 API、执行统计迁移、恢复数据库后，先在 `feelcurve-api` 的 PM2 实际工作目录运行只读预检。当前生产目录为 `/opt/feelcurve-api-full-20261229-152154`；以后切换 API 目录时，以 `pm2 show feelcurve-api` 的 `exec cwd` 为准。它不会修改数据库，检查 SQLite 完整性、必需的表和字段、最近 90 天 `DailyMetric` 覆盖、待清理数量，以及 `ANALYTICS_SALT`、`FEELCURVE_USAGE_PORT` 两个环境变量提示；任一项失败时退出码为 1。

```sh
cd /opt/feelcurve-api-full-20261229-152154
node scripts/analytics-preflight.cjs
```

仅核对备份时可运行 `node scripts/analytics-preflight.cjs --db=/opt/feelcurve-data/backup.db --skip-rollup-coverage`。预检和维护报告都包含实际数据库路径 `databaseFile`，执行写操作前先核对该字段。新版脚本也接受 `--db <文件>`。旧版统计脚本会忽略空格写法，混合版本环境中请使用等号写法。更新时应同步上传 `scripts/` 整个目录（含共享的 `database-cli.cjs`）并重新构建同一版本的 API。执行 `git` 更新前仍按[数据库维护](../docs/backend/database.md)完成在线备份和完整性检查。

推荐用 systemd timer 每天北京时间约 03:30 自动补齐汇总并清理过期明细。单元文件随 `deploy/` 目录发布到 `/opt/feelcurve/deploy/`；仓库里的 service 已将 `WorkingDirectory` 指向当前 API 目录 `/opt/feelcurve-api-full-20261229-152154`。首次安装或 API 目录变化后，按 `pm2 show feelcurve-api` 的 `exec cwd` 核对并修改 `WorkingDirectory`；再确认 `command -v node` 指向的路径在 systemd 的默认 PATH 内，如果不在（例如通过 nvm 安装），把 service 文件 `ExecStart` 改成该 Node 可执行文件的绝对路径。

```sh
sudo cp /opt/feelcurve/deploy/feelcurve-analytics-maintenance.service /opt/feelcurve/deploy/feelcurve-analytics-maintenance.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now feelcurve-analytics-maintenance.timer
systemctl list-timers feelcurve-analytics-maintenance.timer
sudo systemctl start feelcurve-analytics-maintenance.service
journalctl -u feelcurve-analytics-maintenance.service -n 80
```

立即运行一次并确认日志中的 `databaseFile`、`rollupVerification`、`removedTotal` 和 `finishedAt` 正常。timer 使用 `Persistent=true`，停机错过的任务会在启动后补跑。service 每次运行 `node scripts/analytics-maintenance.cjs --prune --yes`，超时上限 1 小时。脚本用数据库旁的 `.analytics-maintenance.lock` 锁住写模式，定时任务和手工维护冲突时退出码为 3。汇总核对失败时保留明细并以退出码 1 结束。也可手动运行以下命令。

```sh
cd /opt/feelcurve-api-full-20261229-152154
node scripts/analytics-maintenance.cjs
node scripts/analytics-maintenance.cjs --rollup
node scripts/analytics-maintenance.cjs --prune --yes
```

安装并启用 timer 后，在当前 API 目录的 `.env` 设置 `ANALYTICS_MAINTENANCE_SCHEDULED=true` 并重启 `feelcurve-api`，后台“系统设置”才会标记自动清理已配置。这个开关只控制显示，不会启动脚本；未安装 timer 时保持未设置或 `false`。仍建议保留每日数据库备份和监控，不要把自动清理当作备份手段。

可选环境变量 `ANALYTICS_SALT` 用于匿名访客标记的 HMAC，未设置时回退到 `JWT_SECRET`。更换后旧的匿名标记不再匹配。

## 登录后端上线记录（2026-11-11 已执行）

- API 独立目录（2026-11-11 首次部署时为 `/opt/feelcurve-api`，当前实际目录见上文维护章节）。PM2 进程 `feelcurve-api`：`node dist/main.js`、端口 3001、`--max-memory-restart 300M`；`pm2 save` 已包含该进程。
- SQLite：`/opt/feelcurve-data/feelcurve.db`，目录 700、文件 600；已执行 `npx prisma db push`。长期使用前应补 migration 流程。
- 2026-11-11 时的生产环境文件 `/opt/feelcurve-api/.env`（600）：`NODE_ENV=production`、`PORT=3001`、`DATABASE_URL=file:/opt/feelcurve-data/feelcurve.db`、随机 `JWT_SECRET`、`WEB_APP_URL`/`API_PUBLIC_URL`/`CORS_ORIGIN=https://feelcurve.com`、GitHub `GITHUB_CLIENT_ID`。当前环境文件在 API 的 PM2 实际工作目录中。`GITHUB_CLIENT_SECRET` 需通过安全输入写入；为空时 GitHub 登录显示“暂未配置”。不要把 `.env` 提交到 Git 或打进发布包。
- Nginx 在 HTTPS server 的 `location /` 前增加 `location /api/auth/` 转发到 `127.0.0.1:3001`，`/api/health` 仍由 Next 处理；配置备份为 `/etc/nginx/conf.d/feelcurve.conf.bak-20261111-1706`。
- GitHub OAuth App 的 callback URL 为 `https://feelcurve.com/api/auth/github/callback`。
- Web 构建时设置 `NEXT_PUBLIC_API_URL=https://feelcurve.com`（构建时变量）。2026-11-11 已发布并验证注册、自动登录、刷新保持、退出、重新登录、重复注册和错误密码。
- 服务器内存有限：2026-11-11 当时的 `deploy/update-server.sh` 使用 `systemd-run --scope` 限制依赖安装的内存；该步骤已于 2026-12-30 移除，当前发布改为本机构建自包含产物，服务器只解包与切换。脚本只负责 Web，不负责 API。
- 尚未完成：GitHub Client Secret 写入与真实 GitHub 授权验证、邮箱验证、找回密码、账号自助删除。登录接口已有单进程内存限流；JWT 有效期为 7 天，退出只清除 Cookie，已签发的 token 在有效期内仍可用，改密码或停用账号会递增会话版本使其失效。

### 写入 GitHub Client Secret

在项目根目录执行（输入隐藏，Secret 不会出现在命令或 Git 中）：

```powershell
.\deploy\set-github-secret.ps1
```

脚本会按 PM2 给出的 PID 找到 `feelcurve-api` 的实际工作目录，写入该目录下的 `.env` 并重启进程，然后检查 `/api/auth/github` 是否 302 到 GitHub。重定向正确不等于 Secret 一定有效；需在浏览器完成一次 GitHub 授权登录。

### 从零重建 API（备查）

1. 把 `packages/api` 的 `package.json`、`nest-cli.json`、`tsconfig.json`、`prisma/schema.prisma`、`src/` 和完整 `scripts/` 上传到 API 目录（这里以 `/opt/feelcurve-api` 为例，生产以 PM2 实际工作目录为准）。依次执行 `npm install`、`npx prisma generate`、`npm run build`。
2. 参考 `packages/api/.env.example` 写入生产 `.env`，权限设为 600；`JWT_SECRET` 用 `openssl rand -hex 32` 生成，GitHub Secret 用上面的脚本写入。
3. 执行 `npx prisma db push`；长期使用前补 migration 流程，避免长期依赖 `db push`。
4. 执行 `pm2 start dist/main.js --name feelcurve-api --cwd /opt/feelcurve-api --time --max-memory-restart 300M`（`--cwd` 使用上一步的 API 目录），再执行 `pm2 save`。
5. 在 Nginx 的 HTTPS server 中保留 `location /` 给 Next，只增加 `/api/auth/` 到 3001 的转发；执行 `nginx -t` 后 reload。不要把整个 `/api/` 转发到 Nest。
6. GitHub OAuth App 填 callback `https://feelcurve.com/api/auth/github/callback`；构建 Web 时设置 `NEXT_PUBLIC_API_URL=https://feelcurve.com`，发布后验证注册、刷新、退出、重新登录和 GitHub 授权。

## 一键更新（推荐）

保存本机代码后，双击项目根目录的 `update.cmd`。也可以在本机 PowerShell 执行：

```powershell
cd D:\_projects\aiprompt
.\update.cmd
```

脚本会先在本机 WSL 的 Ubuntu-24.04 中安装依赖并执行 `npm run build:web`，再把生产 `.next`、生产 `node_modules` 和发布元数据打成自包含 Linux 产物。发布内容包含未提交到 Git 的修改，无需先执行提交或推送。服务器只校验、解包、短暂停止旧进程、切换目录、启动和检查新版本，不执行 `npm install` 或构建，构建不再占用服务器内存。关闭本机开发服务不会影响这个过程。

本机需要 WSL 发行版（默认 `Ubuntu-24.04`，可用 `-WslDistro` 指定）和 Node.js 22。Node 会从 `~/.local/toolchains/node-v22*`、nvm 或 PATH 中查找；如果安装位置不同，先设置环境变量 `FEELCURVE_WSL_NODE_BIN` 指向 Node 可执行文件。WSL 中还需要 npm、curl、rsync 和 GNU tar。首次构建会下载 npm 依赖，耗时数分钟。

本地构建或产物校验失败时不会上传；服务器仅校验、解包、切换、启动、健康检查或保存 PM2 配置，失败时会尝试恢复旧版本。成功后自动保留当前 Web 版本和最近 3 份 Web 回滚备份、最近 2 个失败发布目录，以及最近 3 个自动上传包。只有名称与发布脚本版本号 `YYYYMMDD-HHMMSS-xxxxxxxx`（8 位小写十六进制）完全一致的 `/opt/feelcurve-backup-*`、`/opt/feelcurve-failed-*`、`/opt/feelcurve-release-*` 和上传目录会参与计数与清理，本次发布刚生成的备份和上传包始终保留。手工命名目录（包括按手动步骤生成的 `feelcurve-release-<时间戳>`）、符号链接、API 目录和数据目录不会由清理逻辑处理。清理只在健康检查和 `pm2 save` 成功后运行；清理失败会记录警告，不会撤销已健康的新版本。成功后，窗口显示 `Deployment complete`，然后打开 https://feelcurve.com 检查页面。

- 本地私钥：`.secrets/_feelcurve-ecs.pem`，仅用于 SSH 认证。
- 本地发布包和记录：`output/deploy/<版本号>/`。
- 服务器上传目录：`/root/feelcurve-uploads/<版本号>/`；自动发布生成的版本号格式为 `YYYYMMDD-HHMMSS-xxxxxxxx`。
- 服务器旧版本：`/opt/feelcurve-backup-<版本号>`。
- 最近 3 份自动回滚备份、最近 2 个失败目录和最近 3 个自动上传包由服务器脚本保留，本次发布的回滚备份和上传包优先保留。只有版本号符合自动格式的目录参与计数和清理，旧目录和遗留的发布准备目录在一次成功发布后删除。
- 手工命名的备份、上传和准备目录（包括手动更新步骤生成的 `feelcurve-release-<时间戳>`）、符号链接、API 备份和 `/opt/feelcurve-data/` 数据库不会由 Web 发布脚本清理。

服务器磁盘预检要求可用空间至少达到产物解压后大小再加 6 GiB。空间不足时会在解包前停止发布，不触碰线上版本。查看根分区空间可运行 `df -h /`。

打包范围固定为项目的包配置、`packages/`、`deploy/`、`packages/web/.next` 的生产产物和 `node_modules` 中的生产运行时。开发缓存 `.next/cache`、`.next/dev`、`.next/diagnostics`、`.next/types`、`.next/trace*`，以及私钥、`.secrets`、`.env*`、本地数据库和源码映射会被排除。`packages/web/.next/node_modules` 中 Next 运行时需要的虚拟模块可以保留，但其中也不能包含私有文件。归档中存在软链接或硬链接时会拒绝上传。服务器再次验证包的 SHA-256、成员路径、文件类型、预构建标记和 Next 运行时，并使用文件锁阻止同时更新。

仅在本机构建并检查包，不连接服务器：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy\update.ps1 -PackageOnly
```

已有构建好的自包含产物时，可以先只校验，或直接发布：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy\update.ps1 -ArtifactPath .\output\deploy\<版本号>\source.tar.gz -PackageOnly
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy\update.ps1 -ArtifactPath .\output\deploy\<版本号>\source.tar.gz
```

服务器只有 2 vCPU / 1.7GiB 内存，不能再在服务器执行 `npm ci` 或构建。旧的 `-SourceBuild` 参数会直接报错退出；`update-server.sh` 里保留的源码模式和预构建模式只用于兼容历史测试，不用于生产发布。

更换服务器或私钥路径时：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy\update.ps1 -Server 47.116.63.161 -KeyPath "D:\_projects\aiprompt\.secrets\_feelcurve-ecs.pem"
```

脚本沿用电脑已验证的 SSH 主机记录，不自动信任新主机。服务器需要 FeelCurve、Node.js 22（只用于运行 Next）、PM2、Python 3、curl、tar 和 flock，不再需要 npm 或编译工具链；当前 Ubuntu 服务器已具备这些条件。

## 目录与服务

- 源码：`/opt/feelcurve`
- PM2 进程：`feelcurve-web`
- Next.js：`127.0.0.1:3000`，由 Nginx 转发公网 80/443 端口（443 为 HTTPS，80 仅做跳转）
- Nginx 配置：`/etc/nginx/conf.d/feelcurve.conf`
- 运行环境：Node.js 22、npm、PM2、Nginx

## 安装和构建

正常发布由 `update.cmd` 在本机 WSL 中构建，服务器只解包产物并运行。服务器上的 `/opt/feelcurve` 已经带有生产 `node_modules` 和 `.next`，发布完成后不要手工执行 `npm ci`。

如需验证本机构建的产物，可在 WSL 中直接运行：

```bash
bash deploy/build-web-artifact.sh output/deploy/package.tar.gz https://feelcurve.com
```

不要手工上传本机的普通 `node_modules`、`.env` 或 `.secrets`；发布脚本只打包 WSL 中重新安装并筛选过的 Linux 生产产物。本地私钥仅用于 SSH 连接，保存在 Git 忽略的 `.secrets/` 目录内。

## 后台运行

```bash
pm2 start /opt/feelcurve/deploy/ecosystem.config.cjs
curl -I http://127.0.0.1:3000
pm2 startup systemd -u root --hp /root
pm2 save
```

配置为单个进程，内存超过 512MB 时自动重启。工作目录固定为 `packages/web`，确保动效源码读取路径正确。

## Nginx

首次部署、确认目标配置文件尚不存在时执行：

```bash
cp -n /opt/feelcurve/deploy/feelcurve.nginx.conf /etc/nginx/conf.d/feelcurve.conf
nginx -t && systemctl reload nginx
```

若目标配置已存在，应先核对并备份再更新。配置按 `feelcurve.com`、`www.feelcurve.com` 和公网 IP 匹配站点；更换 IP 或绑定域名时，同时更新 `server_name`。

模板本身是首次部署用的 HTTP 版本；HTTPS 由 certbot 在此文件基础上自动生成（见下节），线上已启用 TLS 时不要直接用模板覆盖。

## HTTPS

证书由 Let's Encrypt 经 snap 版 certbot 签发。不要安装 apt 版 certbot：Ubuntu 22.04 自带的 1.21 版本会因机器上遗留的旧证书 lineage 报错，且会与 snap 版重复定时续期。

```bash
snap install --classic certbot
/snap/bin/certbot --nginx -d feelcurve.com -d www.feelcurve.com \
  --non-interactive --agree-tos --register-unsafely-without-email --redirect
```

- 证书与私钥：`/etc/letsencrypt/live/feelcurve.com/`，有效期至 2027-02-07；certbot 会改写 `/etc/nginx/conf.d/feelcurve.conf` 并自动 reload。
- 自动续期：`snap.certbot.renew.timer` 每天检查两次，无需手工操作；用 `systemctl list-timers | grep certbot` 查看。
- 80 端口对域名和 IP 都 301 到 `https://feelcurve.com`；`https://47.116.63.161` 会因证书不含 IP 而告警，属预期。安全组需放行 443。
- 上线后启用了 HSTS（`max-age=31536000`）。

## 安全响应头

`snippet` 在 `deploy/security-headers.conf`，只包含响应头，不包含 `server` 块。不要用 `deploy/feelcurve.nginx.conf` 覆盖线上配置：前者是首次部署的 HTTP 模板，线上 443 配置由 certbot 改写并维护。

当前按 A2/A3 的实际配置写域名：Umami Cloud 为 `https://cloud.umami.is`，Sentry 使用标准 ingest 域名 `https://*.ingest.sentry.io` 和 `https://*.ingest.us.sentry.io`。如果改成自托管 Umami 或非标准 Sentry 域名，先替换 snippet 中的域名再加载。

### 安装 snippet

发布后 `deploy/` 已同步到 `/opt/feelcurve/deploy/`，在服务器执行：

```bash
sudo install -d /etc/nginx/snippets
sudo install -m 0644 /opt/feelcurve/deploy/security-headers.conf \
  /etc/nginx/snippets/feelcurve-security-headers.conf
```

如果还没发布，也可以在本地 PowerShell 执行：

```powershell
ssh -i .secrets\_feelcurve-ecs.pem root@47.116.63.161 "install -d /etc/nginx/snippets"
scp -i .secrets\_feelcurve-ecs.pem deploy\security-headers.conf root@47.116.63.161:/etc/nginx/snippets/feelcurve-security-headers.conf
```

### 引入 HTTPS server

线上配置文件是 `/etc/nginx/conf.d/feelcurve.conf`。先备份：

```bash
sudo cp /etc/nginx/conf.d/feelcurve.conf /etc/nginx/conf.d/feelcurve.conf.bak-$(date +%F)
```

然后找到 `listen 443 ssl` 且 `server_name` 包含 `feelcurve.com` 的 **HTTPS server**，在 `server { ... }` 内、`location` 外加入：

```nginx
include /etc/nginx/snippets/feelcurve-security-headers.conf;
```

不要：

- 用 `deploy/feelcurve.nginx.conf` 覆盖 `/etc/nginx/conf.d/feelcurve.conf`，否则会丢掉 certbot 的证书和 80→443 跳转配置；
- 把 include 放进某个 `location` 里；
- 在 `next.config.ts` 再加一份 CSP 或同名响应头（会出现两个头）；
- 把 CSP 改成 enforcing，或修改 HSTS、证书、跳转。

`add_header` 的继承规则：如果某个 `location` 自己写了 `add_header`，server 级的这些头不会自动继承到该 location。当前站点的 `location /` 没有自己的 `add_header`；以后若新增，需要把 include 放进该 location 或合并 header。

### 重载并验证

```bash
sudo nginx -t
sudo systemctl reload nginx
curl -sI https://feelcurve.com | grep -iE 'content-security|x-content|referrer|permissions|x-frame'
```

应看到 5 个响应头，其中 CSP 的名字必须是 `Content-Security-Policy-Report-Only`，不能是 `Content-Security-Policy`。子路径也应带同样的头：

```bash
curl -sI https://feelcurve.com/effects/magnetic-button | grep -i 'content-security-policy'
```

### 观察期

先保持 Report-Only 至少 1 周，观察浏览器 Console 的 CSP 报告，以及 Umami/Sentry 请求是否被拦截。当前 header 没有 `report-uri`/`report-to`，不会把报告集中上传；要集中收集需另加端点（本阶段未配置）。

1 周后收紧时优先用 nonce/hash，不要把 `'unsafe-inline'` 长期留在脚本策略里；`'unsafe-eval'` 也应评估移除。先确认 Next.js 内联脚本、`https://cloud.umami.is` 和 Sentry ingest 域名都在策略里，再切换成 enforcing，并保留 Report-Only 版本和回滚步骤。

## 访问统计（Umami）

统计默认关闭。`packages/web/lib/analytics-config.ts` 中两个常量都为空时，页面不会渲染 Umami 脚本，也不会发出统计请求；清空常量并重新发布即可关闭。

### Umami Cloud

1. 在 https://umami.is/ 注册并登录，新建 website，域名填 `feelcurve.com`。
2. 打开该 website 的 Tracking code，复制 `script.js` 地址和 `data-website-id`。
3. 填入 `packages/web/lib/analytics-config.ts`：

```ts
// 以 Umami 控制台 Tracking code 显示的地址为准。
export const UMAMI_SCRIPT_URL = "https://cloud.umami.is/script.js";
export const UMAMI_WEBSITE_ID = "<你的 website id>";
```

这两个值都是公开信息，会出现在页面 HTML 里，不是密钥。不要把 Umami API key、登录密码或其他令牌写进仓库。

### 自托管 Umami

在自托管实例中新建 website 后，把 `UMAMI_SCRIPT_URL` 设为 `https://<你的 Umami 域名>/script.js`，`UMAMI_WEBSITE_ID` 填该 website 的 ID。脚本地址必须能被公网 HTTPS 访问；不需要新增 npm 依赖或构建环境变量。

### 发布与验证

```powershell
cd D:\_projects\aiprompt
.\update.cmd
```

发布后：

1. 打开 https://feelcurve.com，在浏览器 DevTools 的 Network 面板筛选 `script.js`，确认请求返回 200；Console 执行 `window.umami` 应能看到跟踪对象。
2. 在 Umami 的 Realtime 或 Events 中确认出现页面访问（PV）。
3. 点击任意“复制提示词”按钮，确认出现事件 `copy_prompt`，属性包含 `slug`、`surface`、`stack`、`variant`、`lang`。
4. 把两个常量改回空字符串并重新发布，确认不再请求 Umami、Console 无报错。

埋点只发送上述公开元数据；不会发送提示词正文、源码、邮箱，也不会把 IP 放进事件参数。

## 错误上报（Sentry）

默认关闭。`packages/web/lib/telemetry.ts` 里的 `SENTRY_DSN` 为空时，Sentry 的 `enabled` 为 `false`，不会发送上报请求；填入 DSN 并重新发布后启用。

### 创建项目并填入 DSN

1. 登录 https://sentry.io/，新建 Project，平台选 Next.js。
2. 在 Project Settings → Client Keys (DSN) 复制 DSN。
3. 填入 `packages/web/lib/telemetry.ts`：

```ts
export const SENTRY_DSN = "https://<key>@o<orgId>.ingest.sentry.io/<projectId>";
```

DSN 是公开标识，会出现在浏览器请求里，不是密钥。`SENTRY_AUTH_TOKEN` 是密钥，绝不能写进仓库或提交到 Git。

### 发布

```powershell
cd D:\_projects\aiprompt
.\update.cmd
```

### 验证

Sentry 官方说明：直接在浏览器 DevTools Console 里 throw 的错误可能被沙箱化，不会触发上报。用下面的临时文件在本地验证，验证后删除，不要发布到线上。

1. 浏览器端：临时新增 `packages/web/app/sentry-test/page.tsx`：

```tsx
"use client";

export default function SentryTestPage() {
  return (
    <button
      type="button"
      onClick={() => {
        throw new Error("sentry-browser-test");
      }}
    >
      触发浏览器错误
    </button>
  );
}
```

运行 `npm run dev --workspace @feelcurve/web`，打开 `http://127.0.0.1:3000/sentry-test`，点击按钮，Sentry Issues 应出现 `sentry-browser-test`。

2. Server 端：临时新增 `packages/web/app/api/sentry-test/route.ts`：

```ts
export function GET() {
  throw new Error("sentry-server-test");
}
```

访问 `http://127.0.0.1:3000/api/sentry-test`，Sentry Issues 应出现 `sentry-server-test`；该错误由 `instrumentation.ts` 的 `onRequestError` 捕获。

3. 验证完成后删除两个临时文件，再确认 `git status` 不包含它们。

### Source map 与令牌

P0 不上传 source map：`packages/web/next.config.ts` 中已设置 `sourcemaps: { disable: true }`，构建不读取 `SENTRY_AUTH_TOKEN`，没有 token 也不会失败。P1 需要可读堆栈时再配置 Sentry 的 `org`、`project` 和服务器/CI 环境里的 `SENTRY_AUTH_TOKEN`，并去掉该禁用项；令牌只放在部署环境，不进仓库。

错误上报不会主动附加提示词正文或源码；`dataCollection` 已关闭默认用户信息和请求体采集，Session Replay 也未开启。

## 可用性监控

站点提供只读健康检查接口 `GET /api/health`：

```json
{ "status": "ok", "timestamp": "2026-11-09T09:00:00.000Z", "uptime": 12345 }
```

- 固定返回 `200`，响应头 `Cache-Control: no-store`，不包含提交号、环境变量或主机名。
- 与其他页面共用 Nginx 现有的 `/` 转发，不需要新增 location。
- 本机或服务器验证：

```bash
curl -i http://127.0.0.1:3000/api/health
curl -fsS http://127.0.0.1:3000/api/health | grep -q '"status":"ok"' && echo "health: ok"
```

第一条确认状态码和响应头；第二条在 HTTP 非 2xx 或 JSON 不是 `status: ok` 时返回非零退出码。

### 外部监控（UptimeRobot / BetterStack）

这部分需要监控平台账号，按下面的步骤在平台控制台手动完成；仓库中不保存账号、Webhook 地址或令牌。

1. 登录 https://uptimerobot.com 或 https://betterstack.com，创建监控。
2. 健康接口监控：
   - URL：`https://feelcurve.com/api/health`
   - 间隔：5 分钟
   - 判定：HTTP 状态码为 `200`，且响应体包含 `"status":"ok"`。UptimeRobot 选 Keyword 类型并填关键字 `"status":"ok"`；BetterStack 选 Keyword 类型，或在 HTTP 监控中配置响应体关键字断言。
   - 只有状态码和 JSON 内容同时满足才算健康；只看 `200` 无法发现接口返回错误内容的情况。
3. 页面监控：
   - URL：`https://feelcurve.com/effects/magnetic-button`
   - 间隔：5 分钟
   - 判定：HTTP `200`，并可加一个稳定关键字（如页面标题中的 `Magnetic`）确认拿到的是页面而非错误页。
4. 告警：在 Alert Contacts / On-call 中添加邮箱；需要微信通知时，使用平台的 Webhook 集成转发到企业微信群机器人（或 Server酱等），按对应服务的文档填写地址。至少配置一个实际能收到的渠道，并用平台的测试告警确认送达。
5. 免费套餐可能限制 5 分钟间隔或告警渠道；若 5 分钟不可选，使用套餐允许的最短间隔。

监控只验证 HTTPS 公网入口，不替代 PM2 的进程状态检查。收到告警后先按「常用操作」查看 `pm2 status`、`pm2 logs feelcurve-web` 和 `curl -i http://127.0.0.1:3000/api/health`，再判断是应用、PM2 还是 Nginx/证书问题。

### PM2 日志轮转

服务器执行一次即可：

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 14
pm2 set pm2-logrotate:compress true
```

- `max_size 10M`：单个日志超过 10MB 时轮转。
- `retain 14`：最多保留 14 个历史日志文件。
- `compress true`：轮转后的日志用 gzip 压缩。

查看当前配置和运行状态：

```bash
pm2 conf
pm2 list
pm2 describe pm2-logrotate
ls -lh /root/.pm2/logs/
```

`pm2 conf` 应显示 `max_size: 10M`、`retain: 14`、`compress: true`；`pm2 describe pm2-logrotate` 中 `status` 应为 `online`，`pm2 list` 也应能看到该模块。轮转文件出现在 `/root/.pm2/logs/`（文件名带时间戳，压缩后以 `.gz` 结尾）。

日志轮转只处理 PM2 日志，不需要重启 `feelcurve-web`，也不需要修改 `deploy/ecosystem.config.cjs`；其中的 `name`、`cwd`、`script`、`args`、`instances` 由 `update-server.sh` 校验，保持不变。

## ICP 备案

站点已通过 ICP 备案（安徽管局、个人主体）。按管局要求，首页页脚需要展示备案号并链接到 https://beian.miit.gov.cn/ 。新增备案号后修改前端页脚，再执行 `update.cmd` 部署。域名未备案时阿里云会拦截访问（403 / `Non-compliance ICP Filing`），不要指望用 IP 或非标准端口绕过。

## 常用操作

```bash
pm2 status
pm2 logs feelcurve-web --lines 50 --nostream
pm2 restart feelcurve-web
systemctl is-enabled pm2-root
curl -I https://feelcurve.com
```

需要停止网站时执行 `pm2 stop feelcurve-web`；停止后再执行 `pm2 save` 可保存停止状态。

## 手动更新代码（旧流程，仅备查）

以下流程会在服务器安装依赖并构建，仅适用于内存充足的历史环境，不要再在当前的 1.7GiB 生产机执行。现在使用上文的 `update.cmd` 或 `-ArtifactPath`；服务器已不接受 `npm ci` / `npm run build:web` 作为发布步骤。

更新时在新目录构建，构建成功后再切换。切换期间会短暂重启网站。旧版本目录保留用于回退，Nginx 无需重新配置。

### 1. 本机打包并上传

在 Windows PowerShell 执行。先检查并提交本次要发布的修改，第一次还需把 `.gitignore` 和 `deploy/` 一起提交。`git archive HEAD` 只打包已提交内容，不包含仅保存到编辑器、尚未提交的修改。

```powershell
cd D:\_projects\aiprompt
git status --short
git add .
git commit -m "Update FeelCurve"
```

确认提交成功后，再执行打包和上传：

```powershell
New-Item -ItemType Directory -Path output\deploy -Force | Out-Null
git archive --format=tar.gz --prefix=feelcurve/ --output=output/deploy/feelcurve-update.tar.gz HEAD
scp -i "D:\_projects\aiprompt\.secrets\_feelcurve-ecs.pem" -o IdentitiesOnly=yes "D:\_projects\aiprompt\output\deploy\feelcurve-update.tar.gz" root@47.116.63.161:/root/
```

每条命令成功后再继续。已提交全部修改时可跳过提交步骤。私钥目录被 Git 忽略，不会被此归档命令打包；不要强制将私钥加入 Git，也不要把整个本机项目文件夹上传到公网服务器。

### 2. 在新目录安装和构建

在服务器同一个 SSH 窗口执行以下准备命令。后续切换还会用到 `release` 和 `backup` 两个变量，请保持此窗口打开。

```bash
stamp=$(date +%Y%m%d-%H%M%S)
release="/opt/feelcurve-release-$stamp"
backup="/opt/feelcurve-backup-$stamp"

mkdir "$release" &&
tar -xzf /root/feelcurve-update.tar.gz -C "$release" --strip-components=1 &&
cd "$release" &&
npm ci --workspace @feelcurve/web --include-workspace-root &&
npm run build:web
```

只有看到构建成功并返回命令提示符，才继续切换。构建失败时，当前网站仍使用原目录运行。不要在正在运行的 `/opt/feelcurve` 中执行 `npm ci` 或重建 `.next`。

### 3. 切换版本并验证

在刚才的同一个服务器窗口执行：

```bash
cd /opt &&
test -f "$release/packages/web/.next/BUILD_ID" &&
test -f "$release/deploy/ecosystem.config.cjs" &&
test -d /opt/feelcurve &&
test ! -e "$backup" &&
pm2 stop feelcurve-web &&
mv -T -- /opt/feelcurve "$backup" &&
mv -T -- "$release" /opt/feelcurve &&
pm2 restart /opt/feelcurve/deploy/ecosystem.config.cjs --update-env &&
curl --retry 10 --retry-connrefused --retry-delay 1 --max-time 10 -fsS -o /dev/null http://127.0.0.1:3000/ &&
curl --max-time 10 -fsS -o /dev/null http://127.0.0.1:3000/effects/magnetic-button &&
pm2 save &&
printf 'Update complete. Previous version: %s\n' "$backup"
```

记下最后输出的旧版本路径，并打开 https://feelcurve.com 检查页面。PM2 始终使用固定的 `/opt/feelcurve` 路径；不要直接用另一个目录的配置重启并假定 PM2 会切换工作目录。

### 4. 回退

需要回退时，在同一个 SSH 窗口执行。若已重新登录，先把 `backup` 赋值为第 3 步输出的确切旧版本路径。以下命令保留有问题的新版本目录，方便检查。

```bash
failed="/opt/feelcurve-failed-$(date +%Y%m%d-%H%M%S)"
cd /opt &&
test -f "$backup/packages/web/.next/BUILD_ID" &&
test ! -e "$failed" &&
pm2 stop feelcurve-web &&
mv -T -- /opt/feelcurve "$failed" &&
mv -T -- "$backup" /opt/feelcurve &&
pm2 restart /opt/feelcurve/deploy/ecosystem.config.cjs --update-env &&
curl --retry 10 --retry-connrefused --retry-delay 1 --max-time 10 -fsS -o /dev/null http://127.0.0.1:3000/ &&
pm2 save
```

如果在目录切换中途报错，先保留现场并查看具体路径，不要接着执行其他切换命令。旧版本不会自动删除；按项目 AGENTS.md 规则，需要清理目录时由用户手动处理。
