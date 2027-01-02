# 验收说明

[发布流程](release.md) · [本地启动 API](../../packages/api/README.md) · [部署手册](../../deploy/README.md) · [文案规范](../design/copywriting.md)

验收分三层：本地按改动范围执行的快速检查、Pull Request 自动检查，以及发布前和线上手动检查的页面与后台流程。

## 必备检查

控件视觉改动按[控件验收与交付](../design/control-surfaces.md#验收与交付)复查效果库卡片、详情和离线包。用[本轮操作与预期结果](../design/control-surfaces.md#本轮检查记录)选择回归用例，重点检查 561px 双列卡片、390px 触控详情和减少动态效果。输入类动效在离线沙箱内分别试按钮与回车。

先在仓库根目录安装依赖（`npm install`）。日常运行 `npm run check`，它会比较 `origin/main` 与当前分支、工作区并检查未跟踪文件，根据改动内容选择检查；API 检查会自动生成 Prisma Client：

```sh
npm run check
```

| 改动范围 | 检查入口 | 内容 |
| --- | --- | --- |
| `packages/web/**`、共享目录模型或依赖清单 | `npm run check:web` | Web 类型检查与全部测试 |
| `packages/api/**`、Prisma schema | `npm run check:api` | 生成 Prisma Client，构建并运行 API 测试 |
| `docs/**` 或 Markdown | `npm run check:docs` | 生成文档一致性 |
| 官方快照、加载入口与生成器 | `npm run check:official` | 快照摘要与入口指纹 |
| 路由、构建配置、共享运行时、官方入口、锁文件 | `npm run build:web`（`check` 会追加） | Next.js 生产构建 |

`npm run check -- --dry-run` 只列出命令，`--base <ref>` 更换比较基准，`npm run check:all` 手动运行全部范围。Pull Request 和 main 推送由 `.github/workflows/ci.yml` 执行同一套范围判断并并行检查；本地不用在每次提交前重复跑全量 API 测试与完整构建。

API 测试会先执行 `nest build`，再启动真实 Nest 应用访问临时 SQLite 文件，因此构建失败也会让测试失败。Web 测试不需要数据库。

Web 测试由 `tsx --test tests/*.test.ts` 执行，覆盖面包括：

- `copywriting.test.ts`：面向用户的中英文文案规则，禁用词和术语回归；
- `registry.test.ts`、`effect-*.test.ts`：动效注册表、顺序、预设、分组、公开目录和导出内容；
- `mcp.test.ts`、`mcp-usage.test.ts`、`public-catalog.test.ts`：MCP 三个工具、输入边界、输出结构、链接和统计脱敏；
- `prompt-copies.test.ts`、`prompt-retrofit.test.ts`、`effect-source.test.ts`：提示词生成、改造模式、依赖与源码清单；
- `analytics.test.ts`、`admin-analytics.test.ts`、`health-route.test.ts`：页面统计脚本、后台页面元数据和健康检查。

API 测试在 `packages/api/tests/` 下，按功能分组。

- `auth.test.cjs`、`email-code.test.cjs`：邮箱验证码、登录注册、会话和 GitHub 绑定边界；
- `account-settings.test.cjs`：昵称和头像、退出其他设备、换绑邮箱、注销账号、验证码校验和邮件内容；
- `reactions-concurrency.test.cjs`：并发收藏和点赞只保留一条记录、只记录一次状态变化，重复取消和账号不存在时的响应，以及当前账号收藏和点赞列表的倒序与隔离；
- `copies.test.cjs`：网页复制和 MCP 获取的五分钟窗口去重、原始与有效计数、登录与游客身份切换、旧数据保留、跨来源边界；
- `growth-analytics.test.cjs`：页面访问、首次归因、增长交互、账号事件、增长报表、长期日汇总、cohort 留存和维护脚本；
- `admin-analytics.test.cjs`：管理员权限、普通账号拒绝、会话版本、使用与页面事件、MCP 调用与搜索漏斗、概览与趋势口径、历史总量计算、账号与互动汇总、系统状态、明细清理和全部 CSV 导出。
- `analytics-ops.test.cjs`：上线预检的通过、失败和警告分支，维护脚本的锁冲突、过期锁恢复、汇总覆盖失败时不删除明细、正常清理和退出码，以及后台自动清理状态开关。
- `admin-account.test.cjs` 覆盖凭据文件冲突、写入失败回滚、账号启停和会话撤销。`analytics-ops.test.cjs` 还会用两个临时库核对目标选择，并连续执行两次清理，检查激活、回访与核心使用人数。
- `admin-effects.test.cjs`、`admin-users-stacks.test.cjs`、`admin-pages.test.cjs`、`admin-mcp.test.cjs` 和 `growth-reports.test.cjs` 覆盖组件筛选、导出、会话、归因、留存和大样本响应时间。

测试使用一次性 SQLite 数据库，通过增量 SQL 或最小表结构建表。需要 HTTP 的用例在回环地址上使用随机端口。测试不读写 `packages/api/.env` 指向的库，也不需要先执行 `prisma db push`。请确保 Prisma Client 与 SQL 文件保持同步。

需要单独验证 API 生产构建时执行：

```sh
npm run build --workspace @feelcurve/api
```

Web 的 `npm run build --workspace @feelcurve/web` 会生成源码清单并运行 Next.js 构建。`check` 只在路由、构建配置、共享运行时和官方入口变化时追加这一项；发布前仍按[发布流程](release.md)执行完整构建。

## 字体子集、演示视频和文案

改动任何中文文案后要重建自托管字体子集并提交 `packages/web/app/(site)/fonts/*.woff2`：

```sh
python packages/web/scripts/subset-fonts.py
```

改动首页工作台或磁吸按钮 Demo 的文案和样式后，需要重录演示视频，按 [AGENTS.md](../../AGENTS.md) 的要求确认循环没有可见跳帧：

```sh
npm run record:hero-demo --workspace @feelcurve/web
```

这两项属于发布前门禁的一部分，脚本本身不在普通单元测试里执行。

## 发布脚本回归

修改 Web 发布脚本后，先运行脚本测试，再进行正式发布。第一项使用 Windows PowerShell 和本机 WSL 验证产物校验器；第二项在 WSL Ubuntu 的仓库根目录执行，使用模拟 PM2 验证服务器切换、失败回滚、锁和清理行为，不会连接生产服务器。

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy\tests\test-package.ps1
```

```sh
python3 deploy/tests/test-update-server.py --script deploy/update-server.sh --root /tmp/feelcurve-update-test-$(date +%Y%m%d-%H%M%S)
```

`test-package.ps1` 检查自包含产物可以发布，并拒绝 `.next/cache` 和依赖目录里的私有环境文件。`test-update-server.py` 的 `--root` 需要是一个尚未存在的临时输出目录，测试保留该目录供排查。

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

## 增长分析端到端验收

`packages/web/scripts/verify-e2e.mjs` 用无头浏览器跑一遍真实的匿名访问、活动参数、提示词复制、邮箱注册和后台报表，覆盖增长链路。它需要本地 Web 和连接一次性 SQLite 数据库的本地 API。脚本会注册真实测试账号并写入统计明细，只能连接临时数据库。先应用全部 `prisma/changes/*.sql`，让 API 使用 `MAIL_PROVIDER=log` 并把标准输出重定向到本地日志文件，再提供独立管理员账号与日志路径。默认 Web 地址为 `http://127.0.0.1:3410`：

```sh
cd packages/web
VERIFY_BASE=http://localhost:3000 VERIFY_API_LOG=<临时库 API 日志路径> VERIFY_ADMIN_EMAIL=<管理员登录邮箱> VERIFY_ADMIN_PASSWORD=<管理员密码> VERIFY_OUT=<可选截图目录> node scripts/verify-e2e.mjs
```

脚本先以游客身份从带 `utm_source`、`utm_medium`、`utm_campaign` 和广告点击编号的地址进入组件库，打开磁吸按钮详情并复制提示词，再注册账号、登录、再次复制并访问后台增长分析页。成功时输出活动渠道、注册、7 日内激活和 cohort（注册人群分组）数据，核对一次性管理员能看到对应渠道和落地页、未保存搜索词等原始内容，并等待页面显示格式化后的转化率百分比。脚本按本地主机检查地址，浏览器用户代理会去掉无头标记；需要设置 `CHROME_PATH` 时指定本机 Edge、Chrome 或 Chromium。`VERIFY_ADMIN_EMAIL`、`VERIFY_ADMIN_PASSWORD` 与 `VERIFY_API_LOG` 必填，`VERIFY_OUT` 用于保存截图。

浏览器验收不属于每次提交的必跑项。`packages/web/scripts/` 中的脚本按改动范围选最小集合，不要全部运行：

| 改动范围 | 常用入口 |
| --- | --- |
| 后台、登录或统计 | `verify-admin.mjs`；需要真实写入链路时再用 `verify-e2e.mjs`（一次性临时库） |
| MCP 协议 | `verify-mcp.mjs` |
| 复制提示词计数 | `verify-copies.mjs` |
| 官方直出与用户包 | `verify-catalog.mjs`、`verify-architecture.mjs`（一次性临时库） |
| 某一批视觉改版 | `verify-atlas.mjs`、`verify-xiaxia.mjs`、`verify-expansion.mjs`、`verify-tactile.mjs`、`verify-xiaxia-4.mjs` 中只运行涉及的那组 |
| 早期动效的特定交互 | `verify-existing-effects.mjs`、`verify-interactive.mjs`、`verify-scroll.mjs` 中按覆盖范围选择 |

`verify.mjs`、`verify-p0.mjs`、`verify-p1.mjs`、`verify-p1-http.mjs`、`verify-polish.mjs`、`verify-library-layout.mjs`、`verify-packages.mjs` 等保留为历史批次或专项调查脚本，不再作为日常门禁；只有改动正好落在它们覆盖的流程时才运行。浏览器脚本都会启动或访问本地服务并写入截图到 `output/` 或 `VERIFY_OUT`，运行前先看脚本顶部的默认地址和变量。

## 官方直出与用户沙箱验收

`packages/web/scripts/verify-catalog.mjs` 检查上传、编辑、发布、下载和替换官方条目，`verify-architecture.mjs` 继续检查官方直出、用户静态包、版本化运行时、覆盖官方与回滚，以及列表懒加载和预算。两个脚本都会写入数据，只能对一次性的本地库和目录运行。

先准备一个空的临时目录，分别用于 SQLite、`CATALOG_DIR` 和 `CATALOG_PUBLIC_DIR`。把 API 和 Web 都指向这些路径，不要在终端或 `.env` 中留存生产数据库地址、真实管理员密码或生产密钥。示例端口分别是 Web `3417` 和 API `3418`：

1. 设置临时 `DATABASE_URL`、`CATALOG_DIR`、`CATALOG_PUBLIC_DIR`，运行 `npm run prisma:generate --workspace @feelcurve/api` 和 `npm run prisma:push --workspace @feelcurve/api`，再运行 `node packages/api/scripts/init-catalog.cjs`。初始化会写入当前 202 个公开官方条目（201 个原生动效和星轨宝石）、11 条历史记录。`native-switch`、`react-switch` 不进入种子；需要本地验收这两个示例时，构建前设置 `NEXT_PUBLIC_INCLUDE_OFFICIAL_SAMPLES=1`。
2. 用 `node packages/api/scripts/admin-account.cjs create --out <临时凭据文件>` 创建一次性管理员，把邮箱和密码写入临时目录的 `account.json`，结构为 `{"email":"…","password":"…"}`。只用临时密码登录本地页面。
3. 以这些临时环境变量启动 API 和 `npm run build --workspace @feelcurve/web` 生成的生产 Web。构建 Web 时把 API 地址指向 `http://127.0.0.1:3418`，并设置 `REVALIDATE_SECRET` 和 `WEB_REVALIDATE_URL=http://127.0.0.1:3417/api/revalidate` 验证通知。API 和 Web 的密钥必须相同。不要把该内部地址暴露给公网。
4. 在仓库根目录设置以下变量，然后依次运行两个浏览器脚本。脚本只接受回环地址；`VERIFY_DISPOSABLE=1` 和 `VERIFY_CATALOG_TEMP` 用于拒绝误连非临时环境。

```powershell
$env:VERIFY_BASE = "http://127.0.0.1:3417"
$env:VERIFY_API = "http://127.0.0.1:3418"
$env:VERIFY_CATALOG_TEMP = "<上一步的临时目录>"
$env:VERIFY_DISPOSABLE = "1"
$env:CHROME_PATH = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"

node packages/web/scripts/verify-catalog.mjs
node packages/web/scripts/verify-architecture.mjs
```

`verify-catalog.mjs` 会发布并下架示例 `sliding-switch`，`verify-architecture.mjs` 会重新发布该版本，再测试用户包和覆盖官方条目。它会记录冷启动与暖缓存下的运行时和包文件请求，核对官方页没有 iframe、没有用户运行时和 demo 包接口，用户页只在懒加载后创建 iframe。运行结束后删除临时目录及对应后台进程。当前版本的包体预算与同屏 iframe 数通过构建前环境变量 `NEXT_PUBLIC_USER_PREVIEW_BUDGET_BYTES` 和 `NEXT_PUBLIC_USER_PREVIEW_MAX_FRAMES` 设置，公开文件基址通过 `NEXT_PUBLIC_PACKAGE_ASSET_BASE_URL` 设置。

旧的 `verify-packages.mjs` 会自行建立迁移夹具，不读取当前目录服务，因此不能代替上面的双轨验收。脚本生成的 `account.json`、截图、数据库和日志都留在临时目录，不应提交。

## 管理后台浏览器回归

先在空的临时库上跑通上面的增长分析流程，再保留同一个本地 Web、API 和测试账号。用相同的 `VERIFY_BASE`、`VERIFY_ADMIN_EMAIL`、`VERIFY_ADMIN_PASSWORD` 运行以下脚本。如果构建时的 API 地址与临时 API 不同，还要设置 `VERIFY_API` 指向本机临时服务。

```sh
cd packages/web
node scripts/verify-admin.mjs
```

脚本在 1440px 和 390px 宽度下访问 10 条后台路径（数据概览、增长、组件列表与详情、使用记录、页面、地域、MCP、用户、系统设置），验证登录后保留日期和筛选条件、未计入使用次数、组件搜索及导出、清空页面搜索、技术栈组合表格与 CSV 对账、设置页中英文切换。当前导航中的「动效管理」和「推荐排序」不在这个脚本的覆盖范围内，需要另行回归。脚本只允许访问回环地址，除了登录不发送写入请求；测试账号必须属于一次性数据库。

## M1 私人资产生命周期验收

M1 的 API 回归由三组可重复运行的测试覆盖：

- `packages/api/tests/assets-migration.test.cjs`：在新库和带旧数据的库副本上执行 `20270102_user_assets.sql`，比较表结构、索引、外键动作，并核对旧用户、历史投稿、收藏、点赞和时间戳不变。
- `packages/api/tests/assets.test.cjs`：启动真实 Nest 应用和临时 SQLite，覆盖创建、完整参数恢复、版本、恢复旧版、另存、合集、固定版本、重复条目、排序、备注、冲突、并发提交、越权、删除影响、注销级联、统计过滤和 `FEATURE_ASSETS` 开关。
- `packages/api/tests/assets-catalog.test.cjs`：验证同 slug 规格变化、新增参数迁移、旧快照保留、下架后拒绝写入和恢复。

动效参数或提示词规格变动后，先更新 API 使用的规格清单并运行相关检查：

```sh
npm run assets:specs --workspace @feelcurve/web
npm run check:api
```

真实浏览器验收脚本 `packages/web/scripts/verify-m1-assets.mjs` 只连接回环地址和一次性数据库。它从游客调磁吸按钮开始，覆盖登录回跳后由用户确认保存、同账号第二个浏览器上下文精确恢复、切换界面英文后复制中文提示词、版本比较和恢复、合集创建与固定预设版本、键盘与指针排序、私有备注、升级预设版本、合集修订冲突与另存、收藏批量整理、账号隔离、删除影响和占位、桌面/移动端、深浅主题以及减少动态效果。准备两个临时测试账号，不要使用真实账号或生产库：

```powershell
# 1. 一次性数据库（示例：仓库 output/m1-acceptance/m1.db，已被 .gitignore 忽略）
$env:DATABASE_URL = "file:../../../output/m1-acceptance/m1.db"
node packages/api/node_modules/prisma/build/index.js db push --schema packages/api/prisma/schema.prisma --skip-generate

# 2. 启动临时 API（3421）和独立构建的 Web（3422，不覆盖已有 .next 服务）
$env:FEATURE_ASSETS = "true"
$env:WEB_APP_URL = "http://127.0.0.1:3422"
$env:CORS_ORIGIN = "http://127.0.0.1:3422,http://localhost:3422"
$env:PORT = "3421"
node packages/api/dist/main.js

$env:FEELCURVE_NEXT_DIST_DIR = ".next-m1"
$env:NEXT_PUBLIC_API_URL = "http://127.0.0.1:3421"
npm run build --workspace @feelcurve/web
# 另一个终端进入 packages/web 后执行（保留上面两个环境变量）：
# npx next start -p 3422 -H 127.0.0.1

# 3. 用临时测试账号运行真实浏览器验收
$env:VERIFY_BASE = "http://127.0.0.1:3422"
$env:VERIFY_API = "http://127.0.0.1:3421"
$env:VERIFY_EMAIL = "<临时账号甲>"
$env:VERIFY_PASSWORD = "<临时账号甲密码>"
$env:VERIFY_OTHER_EMAIL = "<临时账号乙>"
$env:VERIFY_OTHER_PASSWORD = "<临时账号乙密码>"
$env:VERIFY_OUT = "D:\_projects\FeelCurve\aiprompt\output\m1-acceptance\screens"
npm run verify:m1-assets --workspace @feelcurve/web
```

脚本输出的 `ok: true` 表示所有断言通过；截图保存在 `VERIFY_OUT`。真实 GitHub OAuth 需要外部 OAuth App 凭据，本地未配置时只核对登录页的显式 `next` 链接与 API 模拟回归，不把外部授权记为已实测。关闭开关可在另一个临时 API 进程设置 `FEATURE_ASSETS=false` 后重复 API 检查，不要在共享服务上切换。

## M2 公开身份、分享与改编验收

M2 的自动回归在 M1 回归之外新增两组：

- `packages/api/tests/community-migration.test.cjs`：在 M1 结构副本上写入旧用户、作品、版本、合集条目、备注和收藏，移除 M2 结构后执行一次 `20270103_identity_sharing_community.sql`，核对旧行逐字段不变、旧作品仍为私密且 `moderation=ok`、没有自动生成主页、外键检查与完整性检查通过，并比较全部 M2 表、列、默认值、索引和外键动作与新库一致。
- `packages/api/tests/community.test.cjs`：启动真实 Nest 应用和临时 SQLite，覆盖个人主页字段白名单与并发用户名唯一、保留名、修订冲突、关闭与重开；Q08 固定版本合集分享、私密项逐项授权、单项撤销、轮换、过期和撤销后回到私密；`AssetIdempotency` 不记录分享令牌；公开与草稿版本隔离、发布重放、撤回与重新发布；无改编许可、公开复制和再改编、来源链失效、复制合集过滤与删除作者后的占位；举报、管理员隐藏与连带冻结、作者申诉通过与驳回、手动恢复、驳回举报、审计日志、功能开关、两账号注销清理和旧收藏保留。

真实浏览器验收脚本 `packages/web/scripts/verify-m2-community.mjs` 只连接回环地址和一次性数据库。它从两个旧账号默认没有公开主页开始，覆盖开通主页、封面/链接/头像访客预览、公开主页与 `/u/:handle`、私有预设通过发布面板公开、`/p/:id` 与 `/c/:id` 试玩和提示词复制、游客登录门槛、合集含私密项的发布阻断、仅链接分享令牌只显示一次、`/s#<token>` 读后移除地址片段且只留当前标签页会话存储、合集在 B v2 获授权后编辑出 v3 仍只显示 v2、撤销 B 项保留 A、轮换后旧链接失效、最后一条链接撤销后回到私密、第二账号改编并发布、原作者撤回后副本保留且来源显示不可用、原作者重新发布、游客举报与受理编号、管理员隐藏并冻结衍生、作者申诉通过、恢复后不自动重新公开、管理员驳回举报、双语隐私章节、桌面/移动端、深浅主题、减少动态效果与键盘打开/关闭弹窗。脚本要求四个一次性账号：两个普通创作者、一个第二账号和一个 `isAdmin=true` 的管理员；两个创作者在运行前不应有主页或作品，重复运行前要清理一次性数据库。

```powershell
# 1. 一次性数据库和四个测试账号（示例：仓库 output/m2-acceptance/m2.db，已被 .gitignore 忽略）
$env:DATABASE_URL = "file:../../../output/m2-acceptance/m2.db"
node packages/api/node_modules/prisma/build/index.js db push --schema packages/api/prisma/schema.prisma --skip-generate
# 用 Prisma 或初始化脚本写入四个账号；密码使用临时值，管理员账号设 isAdmin=true。

# 2. 启动临时 API（3431）和独立构建的 Web（3432，不覆盖已有 .next 服务）
$env:FEATURE_ASSETS = "true"
$env:FEATURE_SHARING = "true"
$env:FEATURE_COMMUNITY = "true"
$env:WEB_APP_URL = "http://127.0.0.1:3432"
$env:API_PUBLIC_URL = "http://127.0.0.1:3431"
$env:CORS_ORIGIN = "http://127.0.0.1:3432,http://localhost:3432"
$env:PORT = "3431"
node packages/api/dist/main.js

$env:FEELCURVE_NEXT_DIST_DIR = ".next-m2"
$env:NEXT_PUBLIC_API_URL = "http://127.0.0.1:3431"
npm run build --workspace @feelcurve/web
# 另一个终端进入 packages/web 后执行（保留上面两个环境变量）：
# npx next start -p 3432 -H 127.0.0.1

# 3. 运行真实浏览器验收
$env:VERIFY_BASE = "http://127.0.0.1:3432"
$env:VERIFY_API = "http://127.0.0.1:3431"
$env:VERIFY_EMAIL = "<临时账号甲>"
$env:VERIFY_PASSWORD = "<临时账号甲密码>"
$env:VERIFY_OTHER_EMAIL = "<临时账号乙>"
$env:VERIFY_OTHER_PASSWORD = "<临时账号乙密码>"
$env:VERIFY_ADMIN_EMAIL = "<临时管理员>"
$env:VERIFY_ADMIN_PASSWORD = "<临时管理员密码>"
$env:VERIFY_OUT = "D:\_projects\FeelCurve\aiprompt\output\m2-acceptance\screens"
npm run verify:m2-community --workspace @feelcurve/web
```

脚本输出 `ok: true` 表示所有断言通过，截图保存在 `VERIFY_OUT`。M2 本地验收使用临时账号和一次性数据库，没有操作生产库、真实用户或线上服务；真实外部 GitHub OAuth、真实手机设备和邮件投递没有在本次实测，移动端使用 Edge 390px 视口模拟。链接到期、账号注销和关闭服务器开关由 API 测试验证；仅链接页面的分析排除由浏览器请求监听和单元测试共同验证。个人 MCP 的独立授权（Q08 后半）待 M4，发现、搜索与推荐（Q09/Q10 后半）待 M3，上传包文件与清理（Q20 的文件清理子项）待 M5，均不计为本次已完成。

## 手动验收清单

- **动效设计**　新增、引入或优化动效时，按[动效设计与验收标准](../design/motion-quality.md#交付与复评)在卡片和详情页逐项检查，记录默认画面、操作过程、完成和取消的表现。
- **首页**：中英文切换、导航、搜索、工作台动效、磁吸按钮演示视频循环、复制按钮和计数、移动端宽度下不出现横向滚动。
- **动效库和详情页**：筛选与排序、预设切换、参数滑条、提示词技术栈和变体切换、适用场景与接入说明等折叠面板的标题展开和键盘操作、源码与依赖展示、预览链接可分享并能恢复预设参数、404 页面。
- **账号**：注册、登录、退出、刷新后保持登录、重复邮箱和错误密码提示、GitHub 登录与绑定或解绑、修改密码后旧会话失效、修改昵称和头像（含过大或格式错误文件提示、移除头像）、退出其他设备后旧会话失效、换绑邮箱（新旧邮箱验证码、错误验证码、旧邮箱提醒）、勾选确认并输入验证码注销账号、注销后个人数据删除、收藏和点赞；我的收藏页可切换收藏和点赞，搜索、分类筛选、排序、空状态、登录提示与失败重试正常，中英文和移动端宽度下可用。
- **后台**：普通账号无权限、管理员登录、概览和趋势日期切换、动效和页面排行、单页详情、地区分布、MCP 报表、账号汇总、实时面板、系统状态和 CSV 导出。统计事件产生后稍等再查看。
- **MCP**：`/mcp/setup` 复制出的配置可用，客户端能列出三个工具，搜索「磁吸回弹」「流体渐变」这类用途或动效意图能命中对应动效；搜索结果与 `get_effect` 都包含 `description`、`tags` 和完整 `scenarios`，标签或描述命中的结果排在仅命中场景的结果前面，场景只作灵感示例。获取的提示词与详情页导出一致，错误输入返回安全提示。
- **公开接口**：`GET /api/health`、`GET /api/effects/copies`、`GET /api/effects/usage` 返回正常；公开响应没有用户隐私或原始 IP、User-Agent。
- **部署相关**：Nginx 路由和 `X-Real-IP` 生效，HTTPS 证书有效，`pm2` 中 Web 和 API 均在线，后台可访问，旧版本目录仍可用于回退。

## 四批动效回归

先按[本地运行](../../README.md#本地运行)启动 Web。以下命令在仓库根目录运行，示例使用 3100 端口。浏览器检查需要 Edge 或 Chrome，非标准安装路径可通过 `CHROME_PATH` 指定。每个脚本检查的范围不同，下面几组命令合起来覆盖[四批改版](../design/motion-quality.md#四批动效试玩)，部分脚本也会检查同组其他组件。

```powershell
$env:VERIFY_BASE = "http://127.0.0.1:3100"
node packages/web/scripts/verify-atlas.mjs tear-off-ticket
node packages/web/scripts/verify-xiaxia.mjs
node packages/web/scripts/verify-expansion.mjs bookmark-toggle star-rating vinyl-player pixel-dissolve shared-element-transition
node packages/web/scripts/verify-tactile.mjs
node packages/web/scripts/verify-xiaxia-4.mjs aperture-control sunrise-clock gallery-lightbox composition-grid time-adjuster date-range-picker event-timeline scene-presets period-bars radar-profile storage-quota radar-sweep
```

手动复查时，先在效果库试一遍，再进详情页换预设、调到数值边界并重置。分别用中文和英文搜索第二至第四批，预期每组 8 项。窄屏重点看 561px 双列布局，检查标签、焦点环和拖动端点。用触控模拟时单独记录设备和减少动态效果设置。模拟剪贴板能检查复制内容，系统权限和真机触控需另测。

日期区间需要两次点按。自动化脚本如果在两次点按间滚动页面，可能触发目录侧栏切换，卡片暂停显示时失焦会取消未完成的选区。复查时先把两行日期都移入视口，等布局稳定，再从 2 月 2 日反选到 1 月 30 日，核对 4 个选中日期。另测一次未选完时移出焦点，确认恢复上次完整区间。

<a id="前-40-项与站点导航"></a>

## 前 40 项与站点导航

从仓库根目录启动本地 Web 服务。检查脚本使用 Edge 或 Chrome，非标准安装位置可通过环境变量 `CHROME_PATH` 指定。

```powershell
npm run dev:web -- -p 3100 -H 127.0.0.1
```

另开一个 PowerShell 窗口，在仓库根目录按需运行。每个脚本可能还覆盖其他关联动效。以下编号按 `packages/web/content/effects/registry.ts` 的注册顺序排列。

```powershell
$env:VERIFY_BASE = "http://127.0.0.1:3100"
node packages/web/scripts/verify-existing-effects.mjs
node packages/web/scripts/verify-interactive.mjs
node packages/web/scripts/verify-scroll.mjs
node packages/web/scripts/verify-xiaxia.mjs
```

<!-- effect-verification:start -->
| 范围 | 操作与预期结果 |
| --- | --- |
| 01–05 | 把磁吸距离调为 0，核对光晕关闭且仍有按压反馈。指针移动时，光斑与边框高光跟随指针且透明度同步；按下第一帧就定位到触点。检查中文按字、英文按词的分段，组合字符、变体选择符、连写表情、空白、换行和标点保持完整。透过玻璃能看清深色极光底纹的过渡，按钮内部没有不透明填充。连续提交时只锁定当轮时长和结果，运行中调参不重启计时。 |
| 06–10 | 拖动开关预览拉伸，松手后滑块停在轨道两端，尺寸与参数一致。长按进度在设定时长内填满，提前松开按复位时长退回，完成后切换文案。连续刷新数字并切换进位模式，检查补间时长和进位方向。切换进位模式，核对变化数位滚动方向、未变化位静止且布局不跳动。调整滑动时长与逐块延迟，检查循环和缩放预览中的骨架遮罩。 |
| 11–15 | 列表追加后重播仍保留新增行。通知在入场完成后开始计时。在内容选项和周月视图之间切换，核对指示条位置与宽度；字体加载或容器变宽后重新测量。弹窗支持正反向 Tab 循环，关闭后焦点回到触发按钮。切换主题时圆形揭示从点击点展开，减少动态效果时改为淡入。 |
| 16–20 | 组合方向键控制倾斜。Dock 两端可以聚焦。文字解码可中断。长按 Enter 不会重复点赞。撕取票根向右拖 47px 松开复原、48px 松开撕下，中途按 Escape 取消，按 Enter 撕下后再按一次复原。 |
| 21–25 | 十字线从 60% 向右拖到 64% 松开回到 60%，拖到 65% 松开停在 70%，拖动中按 Escape 恢复上次落点。滚动小地图在内容滚过一屏后框高为地图的四分之一，键盘激活第四幅能跳到底部，跳转中滚轮或 Escape 会停止。棱镜流体标题划过两字依次上色，停止移动 900ms 后恢复静止，按 Enter 重播、Escape 清除。悬挂画廊向左拖 39px 回位、40px 切到下一张，越线拉回或按 Escape 保留原图，方向键首尾循环。噪声溶解点左上角由昼景变夜景，1000ms 后不留昼景像素，中途再点可反向，Escape 回到开始画面。 |
| 26–30 | 唱片轮播从第一张左拖 35px 松开回位、36px 松开换到第二张，拖回、取消或按 Escape 保留选片，左键可从第一张切到第五张。蓄力方块按下 799ms 松开不触发、达到 800ms 只触发一次，提前按 Escape、失焦或触屏滚动取消，按住空格同样生效。裂纹标题默认上下两半相距 14px，指针从上到下时切线限于字框 32% 至 68%，点按或回车固定，再次激活或按 Escape 合拢。幕布菜单打开后聚焦第一项，移到第二项只改变预览，按 Escape 保留第一幅并还焦，再打开选第三项，收起后显示第三幅。剪纸揭幕默认拖到 69% 松手合拢、70% 自动剪完并打开，拉回或按 Escape 取消，回车可完整播放，再按复原。 |
| 31–35 | 滚动边缘折射在 640px 行程滚到 320px 对齐第二幅、640px 显示第三幅，回滚到顶还原第一幅，画面中部无色散，减少动态效果时直接滚动原画。堆叠卡片慢拖后松手回到中心，达到阈值或快甩只换一张，按 Escape 或丢失捕获会复位。滚动文字点亮在途中反向滚动时，同一位置的亮度一致。滚动卡片层叠反向滚动依次还原，最后一张底边与视口对齐。多层滚动视差快速反向滚动停稳后回到起点，各层归位。 |
| 36–40 | 滚动缩放图片滚到一半时缩放比例为起始比例与 1 的平均值，反向滚动还原原图，减少动态效果时直接展示全幅图。隐藏式导航在顶部和越界回弹时不隐藏，连续下滚累计达到阈值才收起，反向上滚达到阈值后重新显示，Tab 进入时立即可见。拖动加减在触发距离前 1px 松手不改数，达到阈值每次松手只改一个步长，按 Escape 或失焦也不改数。弹性滑块拖过端点 1px 时轨道伸长且数值停在 0% 或 100%，越界 40px 时伸长最大拉伸量的一半，松手只确认一次。下拉刷新比触发距离少 1px 松手不刷新，刚好达到时松手刷新一次，越线后推回或按 Escape 不刷新，刷新期间不能再次发起。 |
<!-- effect-verification:end -->

顶栏只在 `app/(site)/layout.tsx` 挂载一次，由 `SiteTopBar` 按路由传入详情页状态。顶栏使用 `SlidingNavIndicator`，沿用导航滑动指示条的时长、厚度和缓动。依次切换首页、效果库、MCP、详情页和隐私页，顶栏与指示条应保持同一实例，没有重新挂载的闪烁；首页与内页切换时会重建章节链接，指示条仍应滑到新的当前链接。鼠标悬停不应移动指示条，可快速移过多个链接确认。按住拖动时才预览指针下的链接，松开后只激活一次，拖到重建后的方法论链接也要能打开对应章节。按 Tab 或方向键后检查指示条是否对齐焦点链接，焦点离开导航后应回到当前页。动效详情归入效果库，首页根据滚动位置高亮方法论或关于。详情页的紧凑按钮沿用工作台配色，返回效果库后恢复主按钮样式。隐私页无对应链接时不显示选中条。宽度不超过 940px 时主导航只保留 MCP，不能给隐藏链接留下指示条。切换中英文和主题后复测，开启减少动态效果时应直接定位。

首页主标语与“浏览效果库”“打开磁吸按钮”“接入 MCP”三个快捷入口同步轮播。鼠标移入任一入口时，标语立即切到该入口对应的一条，紫色高亮块移到该按钮；悬停期间不自动轮播，移出按钮组后从当前一项重新按 3.4 秒计时。键盘聚焦和触屏点击不改变轮播，开启减少动态效果后仍可悬停切换，但不会自动轮播。
