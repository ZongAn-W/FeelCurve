# 发布流程

[部署手册](../../deploy/README.md) · [数据库维护](../backend/database.md) · [验收说明](verification.md) · [变更记录](../../CHANGELOG.md)

项目由 `packages/web`（Next.js 16）和 `packages/api`（NestJS 11 + SQLite + Prisma）组成，两者独立部署：Web 源站在 `/opt/feelcurve`，API 运行在 PM2 的实际工作目录（当前为 `/opt/feelcurve-api-full-20261229-152154`，可用 `pm2 show feelcurve-api` 的 `exec cwd` 确认），数据目录 `/opt/feelcurve-data` 不随版本切换。Web 发布只替换 `/opt/feelcurve`；API、数据库结构和 Nginx 配置由各自流程更新。具体路径、PM2 和服务器命令以[部署手册](../../deploy/README.md)为准，这里给出顺序和检查点。

仓库目前没有使用 Git tag 标记版本，也没有统一的版本号递增规则。发布时在 `CHANGELOG.md` 顶部的“未发布”下追加变更，发布成功后写上日期；需要独立记录的部署可以使用 `deploy/` 下的脚本生成的版本目录名。各组件的 `package.json` 版本号只作标识，不参与构建产物命名。

## 发布前

1. 确认本次要发布的改动已经保存。`update.cmd` 会读取当前工作区，在本机 WSL 中重新安装依赖、构建并打包自包含 Linux 产物，服务器不执行安装或构建；如需只发布已提交内容，仍使用 `git archive` 流程。
2. API 或数据库有变化时先读[数据库维护](../backend/database.md)，准备在线备份和需要的 `prisma/changes/*.sql`。破坏性改动不能靠 `db push` 直接压在线上。上线后在 API 的 PM2 实际工作目录运行 `node scripts/analytics-preflight.cjs`，核对表结构、每日汇总覆盖和清理状态；首次部署统计维护时按部署手册安装并启用 `feelcurve-analytics-maintenance.timer`，成功运行后再设置 API 环境变量 `ANALYTICS_MAINTENANCE_SCHEDULED=true`。
3. 更新 `CHANGELOG.md`，确认 `docs/` 中描述当前行为的章节跟着改动一起提交。
4. 在仓库根目录安装工作区依赖并生成 Prisma Client，API 测试和构建都依赖它。
5. 运行下面的检查，任何一项失败都先修复再发布。文案相关的改动还会触发字体、演示视频和文案回归门禁，见根目录 [AGENTS.md](../../AGENTS.md)。

```sh
npm install
npm run prisma:generate --workspace @feelcurve/api
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
npm test --workspace @feelcurve/api
npm run build --workspace @feelcurve/api
npm run build --workspace @feelcurve/web
```

Web 的 `typecheck`、`test` 和 `build` 在 `packages/web` 下运行，API 的测试会先构建再执行 `node --test`。`record:hero-demo`、浏览器验收和 MCP 冒烟脚本不属于每次提交的必需门禁，发布涉及首页演示、登录、复制统计或 MCP 时按[验收说明](verification.md)额外执行。

官方包变更先按[官方快照与发布流程](../effects/official-snapshot.md)更新提交内的快照，再运行上面的检查。Web 构建只读取提交内的快照和已安装依赖，不会访问相邻仓库。新增官方或修改运行时后，确认构建日志生成了独立动效 chunk，并核对完整页面不请求用户运行时。

发布环境还需要核对：

- API 的 `WEB_REVALIDATE_URL` 指向 Web 内部地址的 `/api/revalidate`，API 与 Web 使用相同的 `REVALIDATE_SECRET`。Web 未配置密钥时接口返回未授权，不会开放匿名刷新。
- 用 `CATALOG_PUBLIC_DIR` 指定公开静态文件目录，再用 `NEXT_PUBLIC_PACKAGE_ASSET_BASE_URL` 指向同内容的静态服务或对象存储地址。默认地址由 API 提供，静态服务和对象存储都需要读取同一批按 SHA-256 命名的文件。静态服务上的目录和文件要禁止目录列表与符号链接逃逸。
- `NEXT_PUBLIC_USER_PREVIEW_MAX_FRAMES` 和 `NEXT_PUBLIC_USER_PREVIEW_BUDGET_BYTES` 在 Web 构建前设置；未设置时使用默认的两个预览框和 900000 字节预算。
- Nginx 只让 API 主机访问 `/api/revalidate`，不要把这个路径放到公网匿名入口。`/demo-runtime/` 和公开包文件的不可变缓存规则应保留 `Cache-Control`、`nosniff`、CORS 和 `Cross-Origin-Resource-Policy`。

## 发布顺序

公开 API 与 Web 的契约以可添加字段为优先。需要两个组件一起变化的改动，先发布向后兼容的一方：新增动效时先更新 API 的动效目录并发布 API，再发布 Web；删除或改名接口、字段时先保留旧版本，在下一个发布周期再清理。

1. **备份**：用 SQLite 在线备份接口保存数据库并确认 `PRAGMA integrity_check` 返回 `ok`。记录当前 API 和 Web 的版本或目录，确保需要时能切回。
2. **数据库**：只执行当前库缺少的增量 SQL。结构变更和对应 API 代码要匹配，旧版 API 必须能忽略新表新列。
3. **API**：在 API 的 PM2 实际工作目录（当前为 `/opt/feelcurve-api-full-20261229-152154`）更新源码、`npm install`、`npx prisma generate`、`npm run build`，重启 `feelcurve-api`。API 不随 Web 的目录切换一起更新，也不由 `update.cmd` 自动处理。
4. **Web**：按[部署手册](../../deploy/README.md)执行 `update.cmd`。脚本先在本机 WSL 中构建并校验自包含产物，再上传到服务器；服务器只解包、切换、短暂重启和健康检查，不运行 `npm install` 或构建。成功后的自动清理只针对 Web 的旧目录和上传包。
5. **Nginx**：只有新增路由或 HTTP 头要求变化时才需要改 `/etc/nginx/conf.d/feelcurve.conf`。必须保证 `/api/auth/`、`/api/effects/`、`/api/admin/`、`/api/analytics/` 转到 3001 并覆盖 `X-Real-IP`，`/api/internal/` 只允许本机访问；其他请求转到 3000。HTTPS 证书由 certbot 管理，不要直接用仓库里的首次部署 HTTP 模板覆盖线上配置。
6. **验收**：检查首页、一个动效详情页、登录注册、收藏与点赞、提示词复制、`/admin` 登录与报表、`/mcp` 客户端调用和 `/api/health` 返回。后台数据在事件发生后异步出现，留有正常延迟。
7. **维护检查**：运行 `node scripts/analytics-preflight.cjs` 确认表结构、最近 90 天 `DailyMetric` 覆盖和清理状态；查看 `systemctl list-timers feelcurve-analytics-maintenance.timer` 与最近一次 service 日志。发布前先按部署手册备份，维护脚本不会替代数据库备份。
8. **内容刷新**：发布、下架、评级、推荐、首页或文案更新后，检查 API 的刷新通知是否返回成功。通知未配置或短暂失败时，官方详情和列表会在最多 60 秒后台刷新后更新。移除条目不会删除浏览器或 CDN 已缓存的旧直链，需要另行清理静态文件与 CDN。

## 验证与冒烟

- `curl -fsS https://feelcurve.com/api/health`，确认 Web 进程正常运行并返回健康状态。
- 打开首页并切到一个动效，确认复制提示词成功且公开计数随后更新。
- 用普通账号访问 `/admin`，应看到无权限提示；用管理员账号确认概览、动效排行和 MCP 报表可打开。
- 修改密码后原会话失效，新密码可以登录。
- MCP 客户端执行 `tools/list` 和一次 `search_effects`，确认返回三个只读工具。
- 需要逐项核对协议、统计和浏览器行为时，按[验收说明](verification.md)运行仓库脚本，脚本只连接本地构建和临时数据库，不直接改生产。
- 增长分析、注册归因和维护逻辑有改动时，在一次性临时库和本地构建上运行 `verify-e2e.mjs` 与 `analytics-ops.test.cjs`，确认浏览器流程、预检失败保护、并发锁和清理结果。

## 回退

- **Web**：停掉新版本服务，把 `/opt/feelcurve` 切回旧目录或保留的备份目录，再重启 PM2 的 Web 进程。自动清理只保留最近几份 Web 备份，重要版本需在发布前另行记录路径或手工备份。
- **API**：停止 `feelcurve-api`，恢复旧 API 目录并重启。保留新版创建的表和列，旧代码会忽略它们；不要为了回退结构执行删表或删列。
- **数据库**：只有数据损坏或结构不兼容且旧代码无法忽略新结构时，才停 API、恢复发布前的在线备份并切回旧版本。恢复备份会丢失备份时间点之后的写入。
- **Nginx**：保留修改前的配置副本，执行 `nginx -t` 通过后再 reload。若证书或 HTTP 头有问题，先回退配置，不要直接停掉 Nginx。

回退后在 `CHANGELOG.md` 记录原因、版本和恢复动作。发布脚本在健康检查或 `pm2 save` 失败时会尝试自动回退，但数据库不会自动回滚；遇到切换中途报错应保留现场，按部署手册的说明处理，不要连续执行多个切换命令。

## 发布记录

每次发布在 `CHANGELOG.md` 增加一条，至少写清日期、涉及组件、用户可见变化、数据库变更和验证结果。真实服务器 IP、SSH 密钥、`.env`、管理员凭据和数据库备份不得写入文档或 Git。
