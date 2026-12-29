# 验收说明

[发布流程](release.md) · [本地启动 API](../packages/api/README.md) · [部署手册](../deploy/README.md) · [文案规范](copywriting.md)

验收分三层：每次提交都要跑的类型检查和单元测试，改动公开契约时补跑的构建与协议脚本，以及发布后手动检查的页面和后台流程。

## 必备检查

先在仓库根目录安装依赖并生成 Prisma Client。API 测试会先执行 `nest build`，再启动真实 Nest 应用访问临时 SQLite 文件，因此构建失败也会让测试失败。

```sh
npm install
npm run prisma:generate --workspace @feelcurve/api
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
npm test --workspace @feelcurve/api
```

Web 测试由 `tsx --test tests/*.test.ts` 执行，覆盖面包括：

- `copywriting.test.ts`：面向用户的中英文文案规则，禁用词和术语回归；
- `registry.test.ts`、`effect-*.test.ts`：动效注册表、顺序、预设、分组、公开目录和导出内容；
- `mcp.test.ts`、`mcp-usage.test.ts`、`public-catalog.test.ts`：MCP 三个工具、输入边界、输出结构、链接和统计脱敏；
- `prompt-copies.test.ts`、`prompt-retrofit.test.ts`、`effect-source.test.ts`：提示词生成、改造模式、依赖与源码清单；
- `analytics.test.ts`、`admin-analytics.test.ts`、`health-route.test.ts`：页面统计脚本、后台页面元数据和健康检查。

API 测试在 `packages/api/tests/` 下，当前有两个文件：

- `copies.test.cjs`：网页复制和 MCP 获取的五分钟窗口去重、原始与有效计数、登录与游客身份切换、旧数据保留、跨来源边界；
- `admin-analytics.test.cjs`：管理员权限、普通账号拒绝、会话版本、使用与页面事件、概览与趋势口径、历史总量计算、账号与互动汇总、系统状态、明细清理和全部 CSV 导出。

这两个测试各自在系统临时目录创建一次性 SQLite 数据库，读取 `prisma/changes/*.sql` 建表，使用随机端口监听回环地址，退出时关闭应用和连接。它们不读写 `packages/api/.env` 指向的库，也不需要先执行 `prisma db push`；需要 Prisma Client 与上述 SQL 文件保持同步。

修改 API 后还应执行：

```sh
npm run build --workspace @feelcurve/api
```

Web 的 `npm run build --workspace @feelcurve/web` 会生成源码清单并运行 Next.js 构建，修改路由、客户端边界、字体或导出时至少执行一次。

## 字体子集、演示视频和文案

改动任何中文文案后要重建自托管字体子集并提交 `packages/web/app/(site)/fonts/*.woff2`：

```sh
python packages/web/scripts/subset-fonts.py
```

改动首页工作台或磁吸按钮 Demo 的文案和样式后，需要重录演示视频，按 [AGENTS.md](../AGENTS.md) 的要求确认循环没有可见跳帧：

```sh
npm run record:hero-demo --workspace @feelcurve/web
```

这两项属于发布前门禁的一部分，脚本本身不在普通单元测试里执行。

## 提示词批量导出

需要让文本客户端或模型逐个试用提示词时，导出当前全部线上动效的默认参数组合：

```sh
cd packages/web
npm run export:prompts
```

脚本写入 `packages/web/exports/<运行标识>/<slug>/<stack>.<variant>.<lang>.md` 和该目录的 `index.json`。运行标识默认是 ISO 时间，可用环境变量 `PROMPT_EXPORT_DIR` 指定目录名；每次运行使用独立目录，不删除已有导出。`index.json` 中每条记录包含动效、技术栈、变体、语言、文件路径、字符数、估算 token 数和参数，`status` 为 `pending`、`passed` 或 `failed`，`tool`、`model`、`date` 由人工在真实工具试用后填写。导出目录不应提交。

## MCP 协议冒烟

修改 MCP 路由、工具声明、导出链接或统计上报后，在本地生产构建上运行：

```sh
cd packages/web
npm run build
npm run start -- -p 3158
# 另一个终端
VERIFY_BASE=http://127.0.0.1:3158 node scripts/verify-mcp.mjs
```

脚本默认只访问回环地址，使用 MCP 客户端库完成 `initialize`、`tools/list` 和三个工具调用，核对输入输出、无 `Mcp-Session-Id`、`Cache-Control: no-store`、`X-Robots-Tag: noindex`，并确认响应和可选的 `VERIFY_MCP_LOG` 日志中不含测试标记和私有输入。`--cases <json>` 可以传入额外的工具用例。脚本不会修改任何编辑器或客户端的 MCP 配置。

## 复制计数和提示词界面的浏览器验收

`packages/web/scripts/verify-copies.mjs` 用一个无头 Chromium（`CHROME_PATH`，否则自动寻找 Edge、Chrome 或 Chromium）访问本地生产构建，拦截 `/copies`、`/usage` 请求并模拟在线、离线、零计数、慢响应等模式。它检查列表和详情页的复制按钮、面板、分享按钮、键盘操作、计数更新、无未授权事件、移动端布局溢出和持久化行为。默认地址 `http://127.0.0.1:3410`：

```sh
cd packages/web
npm run build
npm run start -- -p 3410
VERIFY_BASE=http://127.0.0.1:3410 node scripts/verify-copies.mjs
```

可选变量：`VERIFY_API` 指向本地 API，浏览器只把 `https://feelcurve.com/api` 重写到该地址；`VERIFY_OUT` 把布局截图保存到指定目录。脚本要求页面和 API 都是回环地址。需要用真实 API 验证写入时，只对一次性测试数据库启动 API，不要连生产库运行。

其他浏览器验收脚本都在 `packages/web/scripts/` 下，按改动范围选用：`verify.mjs` 是最大的一套站点流程检查，`verify-interactive.mjs` 检查可交互动效，`verify-existing-effects.mjs` 覆盖早期动效，`verify-p0.mjs`、`verify-p1.mjs`、`verify-p1-http.mjs`、`verify-scroll.mjs`、`verify-xiaxia.mjs` 分别对应升级计划里的不同批次。它们不是 `npm test` 的一部分，通常会启动本地构建并写入截图到 `output/` 或 `VERIFY_OUT`，运行前阅读脚本顶部的默认地址和变量。

## 手动验收清单

- **首页**：中英文切换、导航、搜索、工作台动效、磁吸按钮演示视频循环、复制按钮和计数、移动端宽度下不出现横向滚动。
- **动效库和详情页**：筛选与排序、预设切换、参数滑条、提示词技术栈和变体切换、源码与依赖展示、预览链接可分享并能恢复预设参数、404 页面。
- **账号**：注册、登录、退出、刷新后保持登录、重复邮箱和错误密码提示、GitHub 登录与绑定或解绑、修改密码后旧会话失效、收藏和点赞。
- **后台**：普通账号无权限、管理员登录、概览和趋势日期切换、动效和页面排行、单页详情、地区分布、MCP 报表、账号汇总、实时面板、系统状态和 CSV 导出。统计事件产生后稍等再查看。
- **MCP**：`/mcp/setup` 复制出的配置可用，客户端能列出三个工具，搜索结果和获取的提示词与详情页导出一致，错误输入返回安全提示。
- **公开接口**：`GET /api/health`、`GET /api/effects/copies`、`GET /api/effects/usage` 返回正常；公开响应没有用户隐私或原始 IP、User-Agent。
- **部署相关**：Nginx 路由和 `X-Real-IP` 生效，HTTPS 证书有效，`pm2` 中 Web 和 API 均在线，后台可访问，旧版本目录仍可用于回退。
