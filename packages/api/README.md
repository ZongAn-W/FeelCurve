# FeelCurve API 本地运行

NestJS 11 通过 Prisma 6 访问 SQLite。服务提供邮箱与 GitHub 登录、收藏和点赞、网页复制与 MCP 使用次数、第一方访问统计、管理员报表和 CSV。接口与状态码见 [HTTP 参考](../../docs/backend/api.md)。

## 从空目录启动

在仓库根目录使用 Node.js 22+ 与 npm。新克隆先运行 `npm ci`。已有依赖时可直接准备配置。下列 PowerShell 命令只在本地配置不存在时创建文件。

```powershell
if (-not (Test-Path -LiteralPath packages/api/.env)) {
    Copy-Item -LiteralPath packages/api/.env.example -Destination packages/api/.env
}
```

按[配置表](../../README.md#环境变量)替换 `JWT_SECRET`，确认 `DATABASE_URL=file:./dev.db` 指向本地开发库。相对路径从 Prisma schema 目录解析，默认文件是 `packages/api/prisma/dev.db`。终端中已有的同名环境变量可能优先于文件。先确认目标是本地空库，已有数据按[升级说明](../../docs/backend/database.md)处理。

```sh
npm run prisma:generate --workspace @feelcurve/api
npm run db:push
npm run dev:api
```

另开一个终端，用 Node.js 验证服务和数据库读取。第一行应返回 `{"status":"ok"}`，第二行应得到含 `counts`、`web`、`mcp` 的对象。全新库中 `mcp` 可以为空。

```sh
node -e "fetch('http://localhost:3001/api/health').then(r=>r.json()).then(console.log)"
node -e "fetch('http://localhost:3001/api/effects/usage').then(r=>r.json()).then(console.log)"
npm run dev:web
```

打开 [localhost:3000](http://localhost:3000)，用本地测试账号注册，刷新后收藏一个动效，打开 `/favorites` 查看，再取消收藏。仅开发邮箱登录时留空 GitHub 配置。联调统计和后台见[管理员手册](../../docs/admin/admin.md)。

## 测试与排查

- `npm test --workspace @feelcurve/api` 先执行 Nest 构建，再用临时 SQLite 库运行 `tests/*.test.cjs`，无需手动启动开发服务。单独编译用 `npm run build:api`。修改 schema 后先重新生成 Prisma Client。
- 运维脚本在 `scripts/`：`analytics-preflight.cjs` 做只读预检，检查表结构、每日汇总覆盖和待清理数量；`analytics-maintenance.cjs` 默认输出报告，`--rollup` 补齐最近 90 天汇总，`--prune --yes` 在补齐并核对汇总后分批删除过期明细。运维脚本读取当前目录 `.env` 或 `--db=<file>`，需要已生成 Prisma Client。部署方式和 systemd timer 见[部署手册](../../deploy/README.md#统计维护与上线预检)。
- 只打开 Web 时，预览和复制仍可用。若健康检查成功而统计失败，检查 API 进程实际连接的数据库及 `PromptCopyWindow` 等表，勿对已有库直接重置。
- 浏览器请求失败时，统一使用 `localhost` 或 `127.0.0.1`。核对 `CORS_ORIGIN` 包含 Web 的协议、主机和端口，`NEXT_PUBLIC_API_URL` 指向 API 的站点根地址。更改后重启开发进程，生产 Web 需重建。
- GitHub 回跳失败时，核对 OAuth App 的回调地址与 `GITHUB_CALLBACK_URL` 或 `API_PUBLIC_URL`，检查 `WEB_APP_URL`。本地回调默认 `http://localhost:3001/api/auth/github/callback`。
- 开发服务使用 `src/main.ts` 的全局 `/api` 前缀。反向代理只转发指定路径，详见[部署手册](../../deploy/README.md#路由分流)。Web 的 `update.cmd` 不更新独立 API 进程。
