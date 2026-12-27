# FeelCurve（手感）

> 调好动效，复制给 AI。

FeelCurve 是一个可在线试玩调参的微交互动效与提示词库。内置 25 个真实运行的交互组件，拖动滑块调整参数时，右侧提示词里的数值同步更新，支持 React / Vue / 原生 JS / GSAP / 通用模式及中英文一键复制。

线上地址：https://feelcurve.com

---

## 核心特性

- **真实可交互组件**：25 个微交互覆盖按钮开关、文字数字、内容反馈、卡片布局四类场景，直接在页面内试手感。
- **参数与提示词同步**：组件预览、提示词数值、分享链接共用同一份参数定义；支持完整版、精简版、现有组件改造版三种模式。
- **多技术栈输出**：内置 `React + Tailwind + Motion`、`Vue 3 + Tailwind`、`Vanilla HTML/CSS/JS`、`React + GSAP 3` 以及自动探测项目依赖的「通用」模式。
- **双主题工作台**：支持清爽浅色 / 冷灰暗色一键切换，详情页采用左预览+调参、右吸顶提示词的双栏布局，预览舞台可独立切换深/浅背景。
- **首页演示视频**：首页的磁吸按钮工作台播放约 15 秒的无声循环演示（浅色/暗色 × 中文/英文共四份素材），整张卡片可点击进入完整工作台；真实拖拽调参在各动效详情页与 `/?hero-record=1` 中可用。
- **可选账号系统**：不登录即可浏览、调参、复制与分享；后端提供邮箱密码与 GitHub OAuth 登录，方便后续扩展收藏或自定义上传。

## 内置动效（25）

| 分类 | 效果 |
| --- | --- |
| 按钮与开关 | 磁吸按钮（`magnetic-button`）、液态玻璃按钮（`liquid-glass-button`）、提交按钮三段变形（`submit-button`）、果冻开关（`jelly-toggle`）、长按确认删除（`hold-to-delete`） |
| 文字与数字 | 文字逐字浮现（`staggered-text`）、数字滚动（`animated-number`）、数字滚轴（`digit-roller`）、文字解码（`text-scramble`）、滚动文字点亮（`scroll-text-reveal`） |
| 内容与反馈 | 骨架屏流光（`skeleton-shimmer`）、列表错落入场（`stagger-list`）、浮层退场（`toast-exit`）、点赞粒子爆发（`like-burst`） |
| 卡片与布局 | 光斑卡片（`spotlight-card`）、导航滑动指示条（`nav-indicator`）、弹窗入场（`modal-entrance`）、圆形主题揭示（`theme-reveal`）、3D 倾斜卡片（`tilt-card`）、Dock 图标放大（`dock-magnification`）、堆叠卡片滑动（`swipe-stack`）、滚动卡片层叠（`scroll-card-stack`）、多层滚动视差（`scroll-parallax`）、滚动缩放图片（`scroll-image-zoom`）、隐藏式导航栏（`auto-hide-nav`） |

---

## 技术栈与目录结构

项目使用 npm workspaces 管理 Monorepo：

```text
.
├── packages/
│   ├── web/                  # Next.js 16 + React 19 + Tailwind CSS v4 + Motion
│   │   ├── app/(site)/       # 站点路由（首页、详情工作台、登录注册、隐私页）
│   │   ├── app/api/health/   # 只读健康检查接口 GET /api/health
│   │   ├── components/       # 页面组件、详情工作台与 25 个真实动效源码
│   │   ├── content/effects/  # 动效规格、参数常量、提示词生成器与注册表
│   │   ├── lib/              # 分类检索、URL 参数序列化、i18n、埋点与剪贴板工具
│   │   ├── public/demos/     # 首页演示视频（4 套 mp4 + WebP 海报）
│   │   ├── scripts/          # 提示词批量导出、首页演示视频录制、字体子集生成与浏览器端验收脚本
│   │   └── tests/            # 单元测试（node:test + tsx）
│   └── api/                  # NestJS 11 + Prisma 6 + SQLite
│       ├── prisma/           # schema.prisma 与本地 SQLite 数据库
│       └── src/              # 认证接口（/api/auth/*）与健康检查
├── deploy/                   # Nginx、PM2、安全头配置与一键更新脚本
├── docs/                     # 架构说明、新增动效指南与设计调研记录
└── update.cmd                # Windows 一键构建并发布到服务器的入口
```

---

## 本地开发

环境要求：**Node.js 22+**、npm。仅重录首页演示视频或重建字体子集时，另外需要 Python 3（见下文对应小节）；运行浏览器回归脚本需要本机安装 Chrome 或 Edge。

### 1. 安装依赖

```bash
npm install
```

### 2. 仅启动前端（无需数据库即可浏览与调参）

```bash
npm run dev:web
```

打开 `http://localhost:3000`。

### 3. 启动登录后端（可选）

1. 复制 `packages/api/.env.example` 为 `packages/api/.env`，至少填写 `JWT_SECRET`（可用 `openssl rand -hex 32` 生成）。需要 GitHub 登录时再填 OAuth App 的 Client ID / Secret。
2. 初始化或同步 SQLite 表结构：

   ```bash
   npm run db:push
   ```

3. 启动 API 服务（默认 `http://localhost:3001`）：

   ```bash
   npm run dev:api
   ```

> 前端默认请求 `http://localhost:3001`，本地通常无需配置 `packages/web/.env.local`。生产构建时需设置 `NEXT_PUBLIC_API_URL`。

---

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev:web` | 启动 Next.js 前端开发服务器（`http://localhost:3000`） |
| `npm run dev:api` | 启动 NestJS 后端开发服务器（`http://localhost:3001`） |
| `npm run build:web` | 构建前端生产产物 |
| `npm run build:api` | 构建后端生产产物 |
| `npm run db:push` | 将 Prisma schema 推送到数据库 |
| `npm test --workspace @feelcurve/web` | 运行前端全部 70 项单元测试（规格、提示词、URL 同步等） |
| `npm run typecheck --workspace @feelcurve/web` | 运行前端 TypeScript 类型检查 |
| `npm run export:prompts --workspace @feelcurve/web` | 批量导出所有动效的 Markdown 提示词到 `packages/web/exports/` |
| `npm run record:hero-demo --workspace @feelcurve/web` | 重录首页演示视频（默认录制 4 套；环境与步骤见下文） |
| `python packages/web/scripts/subset-fonts.py` | 按当前源码重新生成内部品牌字体子集（需要 `fonttools`、`brotli`；新增中文文案后运行，见下文） |
| `node packages/web/scripts/verify-interactive.mjs` | 在已启动的站点验收第一批五个交互动效 |
| `node packages/web/scripts/verify-existing-effects.mjs` | 在已启动的站点验收原有 15 项动效的页面与主要交互 |
| `node packages/web/scripts/verify.mjs` | 对已启动的站点运行浏览器回归脚本（默认 `VERIFY_BASE=http://127.0.0.1:3100`；属于尚未适配当前页面结构的历史脚本，见下文） |

### 重录首页演示视频

首页卡片播放的是预录的无声循环视频，素材位于 `packages/web/public/demos/hero-demo-{light,dark}-{zh,en}.mp4` 及对应的 `-poster.webp`。录制时页面通过 `/?hero-record=1` 挂载真实交互工作台，再用真实指针事件完成磁吸、拖动滑块与参数复位。

```bash
# 终端 A：启动被录制的页面（脚本默认 DEMO_BASE=http://127.0.0.1:3100）
npm run dev --workspace @feelcurve/web -- -p 3100

# 终端 B：录制全部 4 套；也可只录指定组合并保留原始帧
npm run record:hero-demo --workspace @feelcurve/web
npm run record:hero-demo --workspace @feelcurve/web -- dark-en --keep-frames
```

录制脚本 `packages/web/scripts/record-hero-demo.mjs` 使用仓库已安装的 `puppeteer-core` 驱动本机 Edge/Chrome（可用 `CHROME_PATH` 指定浏览器），再用 `ffmpeg` 编码 H.264 60fps MP4 并导出 WebP 海报（可用 `FFMPEG_PATH` 指定；找不到时会尝试通过 `python` 导入 `imageio-ffmpeg` 取得其内置 ffmpeg，未安装时先执行 `python -m pip install imageio-ffmpeg`）。`DEMO_BASE` 可指向其他端口；`--keep-frames` 会把原始 JPEG 帧保留在 `output/hero-demo/<variant>/frames/`。录制完成后确认脚本日志显示 `loop delta 0.000px`，并提交更新后的视频与海报。修改首页工作台（`HeroWorkbench` / `HomeHero`）的文案、外观或底色、主题变量或交互参数后应重新录制，避免视频与页面不一致。

### 字体子集重建

站点使用自托管品牌字体：`IBM Plex Sans SC`（400 / 500 / 600）与 `Smiley Sans`（400 italic，得意黑）。样式在 `packages/web/app/(site)/fonts.css`，四个 WOFF2 子集与 SIL OFL 许可文件位于 `packages/web/app/(site)/fonts/`。

子集由 `packages/web/scripts/subset-fonts.py` 生成：扫描 `packages/web` 下除 `node_modules`、`.next`、`scripts`、`tests` 外的 `.ts` / `.tsx` / `.js` / `.mjs` / `.css` 文件，收集源码中实际出现过的字符，再从 `node_modules/@fontsource` 的完整字体裁出所需字形，因此不需要手工维护字符表。

新增或修改中文文案、动效内文字后，如果引入了此前没有的字符，请重新生成子集；否则新字会回退到系统 CJK 字体，与品牌字体不一致。先在仓库根目录安装前端依赖（提供 `@fontsource` 源字体），再执行：

```bash
python -m pip install fonttools brotli
python packages/web/scripts/subset-fonts.py
```

脚本会打印字符清单大小以及每个字体的压缩前后体积与字形数。确认 `packages/web/app/(site)/fonts/` 下的 WOFF2 有更新后一并提交。

### 交互和滚动动效的浏览器验收

用 `npm run dev --workspace @feelcurve/web -- -p 3100` 启动站点，在另一个终端运行 `node packages/web/scripts/verify-interactive.mjs`。已有站点可通过 `VERIFY_BASE` 指定地址。脚本会尝试打开本机 Chrome 或 Edge，也可以用 `CHROME_PATH` 指定浏览器可执行文件。

第一批的脚本检查首页与五个动效详情页的移动端布局，再试拖动回弹、触摸换卡、键盘操作、参数链接、提示词和系统减少动态效果设置。

运行 `node packages/web/scripts/verify-scroll.mjs` 检查第二批的五个滚动动效。脚本在中文桌面和英文触屏视口检查首页卡片、正反向滚动、边界处的页面滚动、导航焦点和减少动态效果设置。两个脚本在断言失败或页面抛出异常时都会以非零状态退出。

### 浏览器端验收（历史脚本）

仓库还保留一份针对早期页面结构编写的浏览器回归脚本 `packages/web/scripts/verify.mjs`，使用仓库已安装的 `puppeteer-core` 驱动本机无头 Chrome / Edge。它覆盖首页结构与效果库卡片、键盘可达性、详情页滑块与提示词同步、复制与导出下载、分享链接、源码 / 改造版、390×844 触屏视口，以及全部 25 个详情页的 Demo 与提示词渲染。每项输出 `PASS` / `FAIL`，末尾汇总通过数，存在失败项时以非零状态码退出。

> **注意**：该脚本尚未适配当前页面结构，部分断言已经过时，例如要求顶部导航为 `Method` 在 `Effects` 之前、导航字体族包含 `SF Pro Text`。在当前版本上运行会出现 FAIL，因此暂时不能作为通过门禁，只适合作为交互检查项参考或迁移起点。

如需运行（例如迁移脚本时自测），先让站点监听默认地址 `http://127.0.0.1:3100`：

```bash
# 终端 A：生产构建启动
npm run build:web
npm run start --workspace @feelcurve/web -- -p 3100

# 终端 B：运行脚本
node packages/web/scripts/verify.mjs
```

也可以先用 `npm run dev --workspace @feelcurve/web -- -p 3100` 启动开发服务器。支持的环境变量：

- `VERIFY_BASE`：被验收站点的 Origin，默认 `http://127.0.0.1:3100`。
- `CHROME_PATH`：Chrome / Edge 可执行文件路径；未设置时按 macOS、Windows、Linux 的常见安装路径查找，找不到会报错并提示设置该变量。

每次运行的截图、下载文件与临时浏览器 profile 写入 `output/verify-<时间戳>/`。

---

## 环境变量

### `packages/api/.env`

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | 是 | Prisma 数据库连接串，本地默认 `file:./dev.db` |
| `PORT` | 否 | API 监听端口，默认 `3001` |
| `JWT_SECRET` | 是 | 会话 JWT 签名密钥（生产未设置时拒绝启动） |
| `WEB_APP_URL` | 是 | 前端地址，用于 OAuth 登录后回跳 |
| `CORS_ORIGIN` | 是 | 允许跨域访问的前端 Origin |
| `API_PUBLIC_URL` | 是 | API 公网地址，用于拼接 GitHub OAuth 回调地址 |
| `GITHUB_CLIENT_ID` | 否 | GitHub OAuth App Client ID（留空时仅保留邮箱登录） |
| `GITHUB_CLIENT_SECRET` | 否 | GitHub OAuth App Client Secret |
| `GITHUB_CALLBACK_URL` | 否 | 自定义回调地址，默认 `${API_PUBLIC_URL}/api/auth/github/callback` |

### `packages/web/.env.local`

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | 否 | 前端请求的 API 地址（构建时注入），本地默认 `http://localhost:3001` |

---

## 登录与安全边界

- 认证接口：`POST /api/auth/register`、`POST /api/auth/login`、`POST /api/auth/logout`、`GET /api/auth/me`、`GET /api/auth/github`、`GET /api/auth/github/callback`。
- 会话使用 `httpOnly` Cookie（`fc_session`，`SameSite=Lax`，有效期 7 天），密码经 `bcryptjs` 哈希保存。生产环境建议让 API 与站点同源或同主域。
- 当前已知边界：暂未实现邮箱验证、找回密码、账号自助删除与登录限流；登出仅清除浏览器 Cookie，已签发的 JWT 在有效期内仍有效。上线公网开放注册前建议补充登录限流并评估缩短会话时长。

---

## 更多文档

- [架构与核心机制](docs/architecture.md)：数据流、双主题与动效舞台、认证分流及注册表校验
- [动效候选清单](docs/effect-roadmap.md) 记录前两批的收录情况、第三至第十批计划新增的 40 个动效，以及按用途分组的 70 个备选动效。
- [新增动效指南](docs/adding-an-effect.md)：从零添加一个动效组件、规格与提示词的完整步骤
- [文案规范](docs/copywriting.md)：中英文写法、去 AI 腔规则、全站术语表及改动后的字体/视频联动清单
- [服务器部署与运维](deploy/README.md)：一键发布（`update.cmd`）、Nginx / HTTPS、安全响应头、Umami / Sentry 与回退流程

---

## 许可

本项目以 [AGPL-3.0](LICENSE) 授权。你可以按许可自由使用、修改和分发，也可以用于商业项目；修改后的版本如果通过网络向公众提供服务，需要按 AGPL-3.0 公开对应的源代码。完整条款见 [LICENSE](LICENSE)。
