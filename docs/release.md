# 发布流程

[部署手册](../deploy/README.md) · [数据库维护](database.md) · [验收说明](verification.md) · [变更记录](../CHANGELOG.md)

项目由 `packages/web`（Next.js 16）和 `packages/api`（NestJS 11 + SQLite + Prisma）组成，两者独立部署：Web 源站在 `/opt/feelcurve`，API 在 `/opt/feelcurve-api`，数据目录 `/opt/feelcurve-data` 不随版本切换。Web 发布只替换 `/opt/feelcurve`；API、数据库结构和 Nginx 配置由各自流程更新。具体路径、PM2 和服务器命令以[部署手册](../deploy/README.md)为准，这里给出顺序和检查点。

仓库目前没有使用 Git tag 标记版本，也没有统一的版本号递增规则。发布时在 `CHANGELOG.md` 顶部的“未发布”下追加变更，发布成功后写上日期；需要独立记录的部署可以使用 `deploy/` 下的脚本生成的版本目录名。各组件的 `package.json` 版本号只作标识，不参与构建产物命名。

## 发布前

1. 确认本次要发布的改动已经提交。`update.cmd` 打包工作区和 `.next`，`git archive` 方式只打包已提交内容，未提交的文件不会上服务器。
2. API 或数据库有变化时先读[数据库维护](database.md)，准备在线备份和需要的 `prisma/changes/*.sql`。破坏性改动不能靠 `db push` 直接压在线上。
3. 更新 `CHANGELOG.md`，确认 `docs/` 中描述当前行为的章节跟着改动一起提交。
4. 在仓库根目录安装工作区依赖并生成 Prisma Client，API 测试和构建都依赖它。
5. 运行下面的检查，任何一项失败都先修复再发布。文案相关的改动还会触发字体、演示视频和文案回归门禁，见根目录 [AGENTS.md](../AGENTS.md)。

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

## 发布顺序

公开 API 与 Web 的契约以可添加字段为优先。需要两个组件一起变化的改动，先发布向后兼容的一方：新增动效时先更新 API 的动效目录并发布 API，再发布 Web；删除或改名接口、字段时先保留旧版本，在下一个发布周期再清理。

1. **备份**：用 SQLite 在线备份接口保存数据库并确认 `PRAGMA integrity_check` 返回 `ok`。记录当前 API 和 Web 的版本或目录，确保需要时能切回。
2. **数据库**：只执行当前库缺少的增量 SQL。结构变更和对应 API 代码要匹配，旧版 API 必须能忽略新表新列。
3. **API**：在 `/opt/feelcurve-api` 更新源码、`npm install`、`npx prisma generate`、`npm run build`，重启 `feelcurve-api`。API 不随 Web 的目录切换一起更新，也不由 `update.cmd` 自动处理。
4. **Web**：按[部署手册](../deploy/README.md)执行 `update.cmd` 或手工目录切换。脚本先在本机构建，再上传构建产物，服务器只安装运行时依赖；成功后的自动清理只针对 Web 的旧目录和上传包。
5. **Nginx**：只有新增路由或 HTTP 头要求变化时才需要改 `/etc/nginx/sites-available/feelcurve.com`。必须保证 `/api/auth/`、`/api/effects/`、`/api/admin/`、`/api/analytics/` 转到 3001 并覆盖 `X-Real-IP`，`/api/internal/` 只允许本机访问；其他请求转到 3000。HTTPS 证书由 certbot 管理，不要直接用仓库里的首次部署 HTTP 模板覆盖线上配置。
6. **验收**：检查首页、一个动效详情页、登录注册、收藏与点赞、提示词复制、`/admin` 登录与报表、`/mcp` 客户端调用和 `/api/health` 返回。后台数据在事件发生后异步出现，留有正常延迟。

## 验证与冒烟

- `curl -fsS https://feelcurve.com/api/health`，确认 API 进程正常运行并返回健康状态。
- 打开首页并切到一个动效，确认复制提示词成功且公开计数随后更新。
- 用普通账号访问 `/admin`，应看到无权限提示；用管理员账号确认概览、动效排行和 MCP 报表可打开。
- 修改密码后原会话失效，新密码可以登录。
- MCP 客户端执行 `tools/list` 和一次 `search_effects`，确认返回三个只读工具。
- 需要逐项核对协议、统计和浏览器行为时，按[验收说明](verification.md)运行仓库脚本，脚本只连接本地构建和临时数据库，不直接改生产。

## 回退

- **Web**：停掉新版本服务，把 `/opt/feelcurve` 切回旧目录或保留的备份目录，再重启 PM2 的 Web 进程。自动清理只保留最近几份 Web 备份，重要版本需在发布前另行记录路径或手工备份。
- **API**：停止 `feelcurve-api`，恢复旧 API 目录并重启。保留新版创建的表和列，旧代码会忽略它们；不要为了回退结构执行删表或删列。
- **数据库**：只有数据损坏或结构不兼容且旧代码无法忽略新结构时，才停 API、恢复发布前的在线备份并切回旧版本。恢复备份会丢失备份时间点之后的写入。
- **Nginx**：保留修改前的配置副本，执行 `nginx -t` 通过后再 reload。若证书或 HTTP 头有问题，先回退配置，不要直接停掉 Nginx。

回退后在 `CHANGELOG.md` 记录原因、版本和恢复动作。发布脚本在健康检查或 `pm2 save` 失败时会尝试自动回退，但数据库不会自动回滚；遇到切换中途报错应保留现场，按部署手册的说明处理，不要连续执行多个切换命令。

## 发布记录

每次发布在 `CHANGELOG.md` 增加一条，至少写清日期、涉及组件、用户可见变化、数据库变更和验证结果。真实服务器 IP、SSH 密钥、`.env`、管理员凭据和数据库备份不得写入文档或 Git。
