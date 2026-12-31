# 验收说明

[发布流程](release.md) · [本地启动 API](../../packages/api/README.md) · [部署手册](../../deploy/README.md) · [文案规范](../design/copywriting.md)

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

其他浏览器验收脚本都在 `packages/web/scripts/` 下，按改动范围选用：`verify.mjs` 是最大的一套站点流程检查，`verify-interactive.mjs` 检查可交互动效，`verify-existing-effects.mjs` 覆盖早期动效，`verify-p0.mjs`、`verify-p1.mjs`、`verify-p1-http.mjs`、`verify-scroll.mjs`、`verify-xiaxia.mjs` 分别对应升级计划里的不同批次。它们不属于 `npm test` 的一部分，通常会启动本地构建并写入截图到 `output/` 或 `VERIFY_OUT`，运行前阅读脚本顶部的默认地址和变量。

## 管理后台浏览器回归

先在空的临时库上跑通上面的增长分析流程，再保留同一个本地 Web、API 和测试账号。用相同的 `VERIFY_BASE`、`VERIFY_ADMIN_EMAIL`、`VERIFY_ADMIN_PASSWORD` 运行以下脚本。如果构建时的 API 地址与临时 API 不同，还要设置 `VERIFY_API` 指向本机临时服务。

```sh
cd packages/web
node scripts/verify-admin.mjs
```

脚本在 1440px 和 390px 宽度下检查 10 个后台入口，验证登录后保留日期和筛选条件、未计入使用次数、组件搜索及导出、清空页面搜索、技术栈组合表格与 CSV 对账、设置页中英文切换。只允许访问回环地址，除了登录不发送写入请求。测试账号必须属于一次性数据库。

## 手动验收清单

- **首页**：中英文切换、导航、搜索、工作台动效、磁吸按钮演示视频循环、复制按钮和计数、移动端宽度下不出现横向滚动。
- **动效库和详情页**：筛选与排序、预设切换、参数滑条、提示词技术栈和变体切换、适用场景与接入说明等折叠面板的标题展开和键盘操作、源码与依赖展示、预览链接可分享并能恢复预设参数、404 页面。
- **账号**：注册、登录、退出、刷新后保持登录、重复邮箱和错误密码提示、GitHub 登录与绑定或解绑、修改密码后旧会话失效、修改昵称和头像（含过大或格式错误文件提示、移除头像）、退出其他设备后旧会话失效、换绑邮箱（新旧邮箱验证码、错误验证码、旧邮箱提醒）、勾选确认并输入验证码注销账号、注销后个人数据删除、收藏和点赞；我的收藏页可切换收藏和点赞，搜索、分类筛选、排序、空状态、登录提示与失败重试正常，中英文和移动端宽度下可用。
- **后台**：普通账号无权限、管理员登录、概览和趋势日期切换、动效和页面排行、单页详情、地区分布、MCP 报表、账号汇总、实时面板、系统状态和 CSV 导出。统计事件产生后稍等再查看。
- **MCP**：`/mcp/setup` 复制出的配置可用，客户端能列出三个工具，搜索「磁吸回弹」「流体渐变」这类用途或动效意图能命中对应动效；搜索结果与 `get_effect` 都包含 `description`、`tags` 和完整 `scenarios`，标签或描述命中的结果排在仅命中场景的结果前面，场景只作灵感示例。获取的提示词与详情页导出一致，错误输入返回安全提示。
- **公开接口**：`GET /api/health`、`GET /api/effects/copies`、`GET /api/effects/usage` 返回正常；公开响应没有用户隐私或原始 IP、User-Agent。
- **部署相关**：Nginx 路由和 `X-Real-IP` 生效，HTTPS 证书有效，`pm2` 中 Web 和 API 均在线，后台可访问，旧版本目录仍可用于回退。

<a id="前-35-项与站点导航"></a>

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

| 范围 | 操作与预期结果 |
| --- | --- |
| 01–10 | 把磁吸距离调为 0，核对光晕关闭且仍有按压反馈。连续刷新数字、切换进位模式、在缩放预览中检查骨架遮罩。 |
| 11–15 | 列表追加后重播仍保留新增行。通知在入场完成后开始计时。弹窗支持正反向 Tab 循环，关闭后焦点回到触发按钮。 |
| 16–20 | 组合方向键控制倾斜，Dock 两端可以聚焦。文字解码可中断，长按 Enter 不会重复点赞。慢拖卡片后松手检查是否越过阈值。 |
| 21–25 | 滚至一半后改变行程，进度保持在一半。滚回同一位置时画面一致，滚到边界后页面能继续滚动。减少动态效果下导航保持可见。 |
| 26–30 | 在阈值前后各松手一次，确认每次最多提交一次。拖过圆心不跳档，双环价格始终满足按步长向上取整的最小间距。 |
| 31–35 | 购物车归零后聚焦加号。色卡单选，色相从 359° 循环至 0°。RGB 通道独立变化。放大镜在四角都可见，按 Escape 恢复原采样点。 |
| 36–40 | 快速将心情评分从 5 调到 1。日历用方向键跨过闰日，PageDown 连翻 12 个月。按住 Enter 只切换一次复选框或灯光。计时器拖过圆心保持原刻度，暂停再继续时保留不足一秒的余量。拉绳越过阈值再拉回，松手不切换。 |

顶栏只在 `app/(site)/layout.tsx` 挂载一次，由 `SiteTopBar` 按路由传入详情页状态。顶栏使用 `SlidingNavIndicator`，沿用导航滑动指示条的时长、厚度和缓动。依次切换首页、效果库、MCP、详情页和隐私页，顶栏与指示条应保持同一实例，没有重新挂载的闪烁；首页与内页切换时会重建章节链接，指示条仍应滑到新的当前链接。鼠标悬停不应移动指示条，可快速移过多个链接确认。按住拖动时才预览指针下的链接，松开后只激活一次，拖到重建后的方法论链接也要能打开对应章节。按 Tab 或方向键后检查指示条是否对齐焦点链接，焦点离开导航后应回到当前页。动效详情归入效果库，首页根据滚动位置高亮方法论或关于。详情页的紧凑按钮沿用工作台配色，返回效果库后恢复主按钮样式。隐私页无对应链接时不显示选中条。宽度不超过 940px 时主导航只保留 MCP，不能给隐藏链接留下指示条。切换中英文和主题后复测，开启减少动态效果时应直接定位。

首页主标语与“浏览效果库”“打开磁吸按钮”“接入 MCP”三个快捷入口同步轮播。鼠标移入任一入口时，标语立即切到该入口对应的一条，紫色高亮块移到该按钮；悬停期间不自动轮播，移出按钮组后从当前一项重新按 3.4 秒计时。键盘聚焦和触屏点击不改变轮播，开启减少动态效果后仍可悬停切换，但不会自动轮播。
