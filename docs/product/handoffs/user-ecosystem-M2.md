# 用户生态 M2 公开身份、分享与改编交接

**阶段与状态**　M2（T06–T08）已完成，未进入 M3。没有提交、推送、建 PR 或部署。

**仓库基线**　`D:\_projects\FeelCurve\aiprompt`，分支 `main`，基线提交 `f23cbb2`。M1 的未提交成果（`packages/api/src/assets/`、`20270102_user_assets.sql`、`/me` 页面、`verify-m1-assets.mjs` 与 M1 文档改动）全部保留；M2 新增改动同样未提交。没有重置、覆盖或删除 M1 文件。

## 完成内容

- **T06 公开身份与个人主页**　新增 `CreatorProfile` 和 `ProfilesService`，实现资料读取、自愿开通、资料保存、用户名归一化与保留名、并发唯一、修订号冲突、关闭影响清单、关闭与重新开启。旧账号默认没有主页；`handle` 首次开通后不可修改。公开响应由独立白名单投影，只返回用户名、显示名、简介、头像地址、静态封面、HTTPS 外链和公开作品摘要，不返回邮箱、用户 ID、登录方式、GitHub 绑定状态或管理员标记。前端新增 [/me/profile](http://127.0.0.1:3432/me/profile) 的 `ProfileEditor` 和 [/u/:handle](http://127.0.0.1:3432/u/alice_ky4m9) 的 `ProfileView`，支持开通、编辑、静态封面（aurora/dune/grid/ink/none）、账号头像复用（不接收新上传）、HTTPS 外链、访客预览、保存前预览、关闭确认和重新开启；`/me`、`/account` 和头像菜单都提供入口。
- **T07 私密、仅链接与公开**　新增 `Distribution`、`ShareGrant`、`ShareEntry`，复用 `Work`、`WorkVersion`、`PresetSettings`、`CollectionEntry`、修订号和 M1 幂等机制。`publish`、`withdraw`、`publishPreview` 统一校验作者状态、目标规格、指定版本、合集条目全部可公开、改装说明和管理限制。发布只更新当前公开指针并写入分发；普通编辑只写草稿。仅链接分享固定到指定 `versionId`，默认 7 天，可选 1/30 天，支持创建、逐项勾选本人私密预设固定版本、单项撤销、轮换整条、撤销整条和到期读取校验。令牌只保存 SHA-256 摘要，原文只在创建或轮换成功响应返回一次，分享接口不套用 `AssetIdempotency`。[/s](http://127.0.0.1:3432/s) 页面从地址片段读取令牌后存入当前标签页 `sessionStorage`、清理地址片段，刷新重新校验；页面不加载 Umami 或第一方页面访问统计，并设置 `Cache-Control: private, no-store`、`Referrer-Policy: no-referrer` 和 noindex。仅链接访客只能试玩、查看参数和复制提示词，不能站内另存或公开改编。
- **T08 公开发布、改编与治理**　新增 `/p/:id`、`/c/:id` 和最小公开列表 [/community](http://127.0.0.1:3432/community)，支持公开可交互 Demo、与默认值差异、提示词复制、登录门槛、公开复制、举报、来源链和管理员治理。预设公开发布可选两个明确许可：`all-rights-reserved`（默认，不允许站内另存/改编）和 `fc-remix-attribution`（允许站内改编，要求保留来源署名）。公开复制预设只允许后者，生成独立私密副本并写入来源版本、根来源和来源许可；改编作品首次公开必须填改动说明。公开合集复制只保留有效公开条目、顺序和来源引用，不复制私人备注，并支持再次编辑时保留他人公开预设引用。原作者编辑、撤回或注销后，副本保留自身合法设置，来源显示为不可用且不回显原作品标题、作者或版本内容。
- **治理与审计**　`CommunityService` 实现举报受理编号、作者申诉、管理员隐藏/恢复、驳回举报、连带冻结衍生作品、申诉通过与驳回和审计日志。管理员接口不返回举报人或作者邮箱、昵称；管理隐藏立即停止公开读取、清空公开指针、撤销分发和分享，恢复只解除限制并要求作者重新发布。衍生冻结沿 `WorkVersion.sourceVersionId` 递归处理并逐件写日志，可分别恢复。后台新增 [/admin/community](http://127.0.0.1:3432/admin/community)，包含举报、申诉、处置记录三个视图和理由必填表单。
- **通用界面与隐私**　新增中英文 M2 字典、静态封面体系、公开作品与个人主页视觉、深浅主题、390px 移动端适配、减少动态效果样式、键盘打开/Escape 关闭弹窗并把焦点还给触发按钮、加载/空/错误/冲突状态。隐私页新增双语第 08 节，说明公开主页、令牌摘要与保留、仅链接统计排除、改编来源、举报申诉、管理日志和尚未确定的最短保留期。中文字体子集已重建；`next.config.ts` 为 `/s`、`/u`、`/p`、`/c`、`/community` 增加私有 no-store 和 noindex 响应头，`.gitignore` 增加 `.next-m2/`。

## 关键文件

- 后端数据与迁移：[schema.prisma](../../../packages/api/prisma/schema.prisma)、[20270103_identity_sharing_community.sql](../../../packages/api/prisma/changes/20270103_identity_sharing_community.sql)。M1 的 `20270102_user_assets.sql` 未改写。
- 后端模块：[community.module.ts](../../../packages/api/src/community/community.module.ts)、[community.controller.ts](../../../packages/api/src/community/community.controller.ts)、[profiles.service.ts](../../../packages/api/src/community/profiles.service.ts)、[distribution.service.ts](../../../packages/api/src/community/distribution.service.ts)、[community-access.service.ts](../../../packages/api/src/community/community-access.service.ts)、[community.service.ts](../../../packages/api/src/community/community.service.ts)、[community.validation.ts](../../../packages/api/src/community/community.validation.ts)、[admin/community.controller.ts](../../../packages/api/src/admin/community.controller.ts)。
- M1 兼容扩展：[assets.service.ts](../../../packages/api/src/assets/assets.service.ts) 增加复制公开作品、公开副本引用校验、真实可见性返回、来源继承和公开元数据；[assets.module.ts](../../../packages/api/src/assets/assets.module.ts) 导出 `CommunityAccessService`；[assets.controller.ts](../../../packages/api/src/assets/assets.controller.ts) 扩展 `/assets/config`；[app.module.ts](../../../packages/api/src/app.module.ts) 与 [admin.module.ts](../../../packages/api/src/admin/admin.module.ts) 注册新模块。
- 前端：`packages/web/lib/community.ts`、`components/community/*`（`PublicWorkView`、`WorkCommunityBar`、`ProfileView`、`ProfileEditor`、`CommunityListView`、`SharedWorkPage`、`Modal`、`UnavailableState`）、`app/(site)/p/[id]/page.tsx`、`c/[id]`、`u/[handle]`、`community`、`s`、`me/profile`、`components/admin/views/CommunityView.tsx`、`app/admin/community/page.tsx`。
- 测试与验收：[community.test.cjs](../../../packages/api/tests/community.test.cjs)、[community-migration.test.cjs](../../../packages/api/tests/community-migration.test.cjs)、[verify-m2-community.mjs](../../../packages/web/scripts/verify-m2-community.mjs)、[community.test.ts](../../../packages/web/tests/community.test.ts)。既有 M1 的 [assets-migration.test.cjs](../../../packages/api/tests/assets-migration.test.cjs) 已改为在 M1 迁移校验后再应用一次 M2 增量脚本，用来对齐当前完整 schema；M1 断言没有放宽。

## 设计偏差与约定

- **公开状态与限制状态分开**　`visibility` 表示对外可见档位，`moderation` 表示 `ok`、`hidden` 或 `frozen`。管理隐藏会把作品改回 `private` 并清空 `publishedVersionId`，恢复只把 `moderation` 改回 `ok`，不自动重新公开。这样作品不会在解除限制时无意重新进入公开列表。
- **分享到期与回到私密**　到期判断在每次解析分享和读取公开内容时实时进行；最后一条有效分享过期后，作品在下一次读取本人分享列表时回到 `private` 并递增修订号。没有引入定时清理作业，后台不依赖异步任务才能保证访问失败。
- **主页关闭与重新开启**　关闭主页会撤回公开作品、停止仅链接作品并撤销全部分享；重新开启不重发作品也不恢复旧链接。旧作品草稿保留，作者需逐件重新发布。
- **许可只有两档**　没有未知或默认授权档。首发默认 `all-rights-reserved`，勾选允许改编需用户主动选择并确认。参考许可文本和争议保留期仍属于上线前决策；本地实现只表达这两档，不虚构其他许可。
- **用户名规则**　去掉展示前缀 `@` 后归一化为小写，3–24 位，首位字母，其余为小写字母、数字或下划线；保留名集合在 `community.validation.ts`。首版不可改名，避免链接和署名漂移。
- **头像范围**　按 M2 Prompt 使用账号已有头像地址或首字母头像，不新增图片上传；账号头像上传仍沿用现有 `/account` 流程。封面使用静态主题（无上传），后续动态封面不在本期。
- **来源继承**　预设新版本和恢复版本继承 `sourceVersionId`、`rootRef`、`sourceLicenseRef`；合集新版本同样保留 `sourceVersionId`、`rootRef`、`sourceLicenseRef`。发布时才写入用户确认的 `licenseRef`。复制公开合集引用他人公开预设时，保存目标版本并在读取/编辑时重新校验其仍公开，失效后对外过滤。
- **公开页索引**　M2 尚无质量门槛 sitemap，公开作品、主页和社区列表保守设置为 `noindex`（详情与主页 `follow`，`/s` 不 follow 且不索引）。M3/M5 有质量政策和精选机制后再决定开放索引。
- **私有备注边界**　备注从不进入公开版本快照、复制合集、分享响应、提示词或统计；公开响应和仅链接响应只返回条目设置、标题、场景和公开参数。

## 新增接口、迁移、开关与回退

### 接口

完整请求、响应和错误码见 [API 参考](../../backend/api.md#公开身份分享与改编m2)。主要入口：

- 身份：`GET/PUT /api/me/profile`、`GET /api/me/profile/impact`、`POST /api/me/profile/close`、`/reopen`、`GET /api/profiles/:handle`。
- 发布与分享：`GET /api/me/works/:id/publish-preview`、`POST /api/me/works/:id/publish`（需要 `Idempotency-Key`）、`POST /api/me/works/:id/withdraw`、`GET/POST /api/me/works/:id/shares`、`POST /api/me/shares/:id/rotate`、`DELETE /api/me/shares/:id`、`DELETE /api/me/shares/:id/entries/:entryKey`、`POST /api/shares/resolve`。
- 公开与改编：`GET /api/works`、`GET /api/works/:id`、`POST /api/works/:id/copies`（登录 + `Idempotency-Key`）、`POST /api/works/:id/reports`（登录）、`GET /api/me/reports`。
- 作者申诉：`GET/POST /api/me/works/:id/appeals`。
- 管理员：`GET /api/admin/community/reports`、`POST /api/admin/community/reports/:id/resolve`、`POST /api/admin/community/works/:id/moderate`、`GET /api/admin/community/appeals`、`POST /api/admin/community/appeals/:id/resolve`、`GET /api/admin/community/logs`。
- 配置：`GET /api/assets/config` 返回 `assets`、`sharing`、`community` 三个布尔值。

### 迁移

- 增量文件为 `packages/api/prisma/changes/20270103_identity_sharing_community.sql`，只增加列、索引和新表。旧账号不会自动开通主页，旧作品保持 M1 的 `visibility`（默认 `private`）、`moderation=ok`、发布字段为空，不生成任何 `CreatorProfile`、分发、分享、举报或申诉行。
- 脚本中的 `ALTER TABLE ... ADD COLUMN` 不能重复执行，已有库按一次执行；新库直接用 Prisma schema。具体步骤、外键删除行为和回退见 [数据库与维护](../../backend/database.md#20270103-公开身份分享与治理迁移)。
- 已验证 M1 数据副本升级后逐字段不变，并与新库的 M2 表、列、默认值、索引和外键动作一致。

### 开关

| 环境变量 | 默认 | 关闭后的服务端与页面行为 |
| --- | --- | --- |
| `FEATURE_ASSETS` | `true` | 保持 M1 行为：资产规格和 `/api/me/*` 资产接口返回 `403 ASSETS_DISABLED`，页面入口隐藏；不改变收藏、游客工作台和公共 MCP |
| `FEATURE_SHARING` | `true` | `/api/profiles/:handle` 返回 404；保存资料、重新开启、创建分享、轮换分享返回 `403 SHARING_DISABLED`；本人仍可读取自己的资料并关闭主页；Web 不显示公开主页设置和分享入口 |
| `FEATURE_COMMUNITY` | `true` | 公开列表为空、公开详情和复制返回 404、发布返回 `403 COMMUNITY_DISABLED`；已有数据不删除；Web 不显示发布与公开入口 |

开关在 API 进程环境变量中读取，修改后需要由负责人在独立进程重启；不要在共享服务上临时切换。验收使用独立端口和独立数据库。

### 回退

1. 先停止写入并备份 SQLite。
2. 恢复上一版 API 前先关闭 `FEATURE_SHARING` 和 `FEATURE_COMMUNITY` 或暂停相关请求，避免旧版 API 不认识 M2 权限状态。
3. 旧版 API 会忽略新增表和列，通常不需要删表。保留 M2 API 或按 `docs/backend/database.md` 的顺序处理 `ShareEntry`、`ShareGrant`、`Distribution`、`Report`、`WorkAppeal`、`ModerationLog`、`CreatorProfile` 后再决定是否删除 `Work`、`WorkVersion` 的 M2 列。
4. 不要删除 M1 的私人作品、版本、合集、备注、收藏和点赞。回退后若仍使用旧版 API，应暂停账号注销，直到能确认旧版能处理 M1 的账号注销联动。

## 验收清单

### M2 验收（本次实测）

环境：Windows 本机隔离验收 API `http://127.0.0.1:3431`，Web `http://127.0.0.1:3432`，一次性 SQLite `output/m2-acceptance/m2.db`，Edge Headless 1440×1000 与 390×844。测试账号均为一次性本地账号，密码为临时测试值，不使用真实用户或生产库。

| 编号 | 结果 | 环境、命令、结果与证据 |
| --- | --- | --- |
| Q07 | 通过（自动化逻辑、API 与真实浏览器） | API 并发 PUT 同一大小写不同用户名只有一人成功、另一人 `HANDLE_TAKEN`；保留名 `HANDLE_RESERVED`、非法格式 `HANDLE_INVALID`、改名 `HANDLE_IMMUTABLE`、旧账号默认 `profile=null`；公开 `/api/profiles/:handle` 与 `/u/:handle` 不含邮箱、账号 ID、`isAdmin` 和未公开作品。证据：`community.test.cjs`、`verify-m2-community.mjs`（profile 开通、预览、访客页、隐私检查），截图 `01`、`02`、`13`–`16`。 |
| Q08 | 通过（API + 真实浏览器；个人 MCP 独立性待 M4） | 公开 A 与私密 B v2 的合集：不勾选时链接只有 A；勾选后访客在合集内可试玩 B v2 但拿不到 B 详情、备注或 v3；B 编辑到 v3 后原链接仍显示 v2；单项撤销 B 后只剩 A；轮换后旧令牌 404、新令牌仍只有 A；API 测试覆盖到期和最后一条链接撤销/过期后作品回到私密。证据：`community.test.cjs` 的完整 Q08 流程、浏览器脚本和截图 `07`–`10`。 |
| Q09 | 通过（M2 范围内） | 含私密项的合集发布预览列出条目位置和标题并禁用发布；公开来源转私密、隐藏、撤回或删除后，公开合集、公开主页计数、公开列表和仅链接视图同步过滤；失效条目的标题、参数、计数不会出现在公开视图。证据：`community.test.cjs` 的 `NON_PUBLIC_ENTRIES`、删除作者后公开集合不可用、公开合集复制与过滤断言；浏览器脚本中发布阻断、来源撤回后合集 404、管理员隐藏后公开页 404；截图 `07`、`12`、`21a`。搜索索引和推荐在 M3 实现，本期只验证公开读取与过滤，未把 M3 发现能力记为本期完成。 |
| Q10 | 通过（M2 范围内） | 公开 v1 后编辑 v2，公开页保持 v1；再次发布才切到 v2；撤回后公开详情、公开列表、公开主页和引用它的公开合集立即不可用，草稿保留且不自动公开；作者重新发布后恢复。证据：`community.test.cjs` 的发布/草稿/撤回/重发断言；浏览器脚本修改 B 到 v3 不改变固定分享、撤回 A、观察公开页和合集 404、再发布；截图 `04`、`11`、`12`、`17`。搜索和推荐流待 M3。 |
| Q11 | 通过（预设/合集范围；原创动效包待 M5） | 乙复制有改编许可的公开预设得到独立私密副本，记录直接来源版本、根来源、原许可和来源链，发布要求改动说明；原作者更新或撤回后副本保留，来源显示不可用且不泄露原作者标题和账号；管理员隐藏并冻结衍生会冻结乙的公开副本，申诉通过只解除限制，需手动重新发布；原作者注销后副本仍保留，引用被删除作品的合集条目变为不可用占位。证据：`community.test.cjs` 的复制、编辑、发布、来源失效、冻结、恢复、注销断言；真实浏览器改编、发布、撤回后来源占位和申诉恢复，截图 `11`、`12`、`22`。 |
| Q12 | 通过（本地验收；证据保留期待上线前确认） | 无改编许可（`all-rights-reserved`）复制返回 `403 REMIX_NOT_ALLOWED`，UI 禁用复制；举报返回唯一受理编号，作者和访客看不到举报人，管理员队列不含举报人邮箱/昵称/ID；管理员隐藏、连带冻结、驳回举报、恢复和审计日志可用；作者申诉支持通过与驳回；恢复不自动发布或恢复分享；隐私页以双语说明待定的最短保留期和上线条件。证据：`community.test.cjs`、`verify-m2-community.mjs`，截图 `20`–`23`。真实外部 GitHub OAuth 未测。 |
| Q20 | 通过（M2 范围内；文件清理待 M5） | 失败：无。存量 M1 数据库副本执行 M2 SQL 后旧数据逐字段不变且 schema 对齐；`FEATURE_COMMUNITY`、`FEATURE_SHARING` 关闭后的服务端行为由 API 测试覆盖，Web 入口按 `AssetsFeatureProvider` 的开关隐藏（本轮没有关闭开关后用浏览器逐页复测入口）；注销在 API 测试中覆盖两个账号及级联清理，其他账号作品/主页/收藏保留；旧链接在撤销、轮换或到期后失效；在隔离副本上执行 `VACUUM INTO` 备份、写入临时标记、覆盖恢复后标记消失、用户 4、作品 11、主页 2、收藏 3、分享 2、日志 5 计数一致且 `PRAGMA integrity_check=ok`；备份回退步骤已写明。M2 没有上传包文件，清理重试子项按计划留待 M5，不计为已完成。 |

**KPI 与定位证据**：`npm run check` 通过（web、api、docs、build，152.1s）；Web 210 个测试、API 71 个测试全部通过；`git diff --check` 通过。最终 `verify-m2-community.mjs` 输出 `ok: true` 且浏览器 `errors=[]`；`verify-m1-assets.mjs` 在最终构建上重新运行输出 `ok: true`。日志位于 `output/m2-acceptance/final-check.log`、`browser-final.log`、`final-web.log`、`m1-regression.log`。真实浏览器截图 24 张在 `output/m2-acceptance/screens/`；M1 回归截图 12 张在 `output/m2-acceptance/m1-regression-screens/`。没有录屏。

### M1 回归（受本次改动影响的 Q01–Q06、Q20）

| 编号 | 结果 | 说明 |
| --- | --- | --- |
| Q01 | 通过（本轮回归） | M1 浏览器脚本在最终构建上重新跑过：游客试玩、提示词复制、参数链接、保存前登录回跳并确认、邮箱登录后恢复；GitHub 真实外部授权仍未测试，沿用 M1 的显式站内 `next` 链接和模拟回调测试 |
| Q02 | 通过（本轮回归） | M1 浏览器脚本和 API/Web 全量回归通过，第二设备恢复六个参数、Vue、精简版、中文提示词，界面英文切换不改变已保存选择 |
| Q03 | 通过（本轮回归） | 既有 M1 测试通过：同名另存、双击幂等、两设备修订冲突、恢复旧版新增版本 |
| Q04 | 通过（本轮回归） | 既有 M1 测试和浏览器脚本通过：多合集引用、重复拒绝、拖动/键盘排序、旧收藏批量整理后不删除预设和合集 |
| Q05 | 通过（自动化回归；浏览器夹具未重做） | API 目录规格变化测试和 Web 单元测试通过；M1 的规格修复真实浏览器夹具属于 M1 验收记录，本轮未重复执行该夹具，不把旧截图当作本轮实测 |
| Q06 | 通过（本轮回归） | 两账号隔离由 API 全量测试、Web 测试和浏览器脚本验证，私有接口统一 404，按 ID 读取他人版本、备注和写入被拒绝 |

## 本地验收地址与服务状态

- Web：`http://127.0.0.1:3432`，API：`http://127.0.0.1:3431`，均运行中；验收 Web 使用独立构建目录 `.next-m2`，没有覆盖用户原有的 3000/3001 服务。
- 本地临时验收账号（均在一次性数据库内，不是生产账号）：
  - `alice@example.com` / `M2Demo-2027!`（作者，主页 `alice_ky4m9`，有公开预设、改编副本和公开合集）
  - `bob@example.com` / `M2Demo-2027!`（第二账号，主页 `bob_ky4m9`，有公开改编）
  - `carol@example.com` / `M2Demo-2027!`
  - `admin-m2@example.com` / `M2Demo-2027!`（管理员，可进入 `/admin/community`）
- 验收链接：
  - 社区列表 `http://127.0.0.1:3432/community`
  - 作者主页 `http://127.0.0.1:3432/u/alice_ky4m9`
  - 公开预设 `http://127.0.0.1:3432/p/pre_05ae31ff6282c815d6bcce8b`
  - 公开改编 `http://127.0.0.1:3432/p/pre_6333e7fa639c306cd8f4f693`
  - 公开合集 `http://127.0.0.1:3432/c/col_60be4f76617b3a61da41d542`
  - 主页设置 `http://127.0.0.1:3432/me/profile`
  - 后台社区治理 `http://127.0.0.1:3432/admin/community`（需管理员登录）
  - 隐私说明 `http://127.0.0.1:3432/privacy`
- 仅链接演示：验收脚本已把私密合集 `col_34c16d44bdcbb7ad9ba2c352` 的测试链接全部撤销，按设计令牌原文不落库。登录 `alice@example.com` 打开 `http://127.0.0.1:3432/me/collections/col_34c16d44bdcbb7ad9ba2c352`，在“发布与分享”中勾选 B 的第 2 版即可重新生成一条只显示一次的链接。

## 未完成项、限制与上游决策

- 真实 GitHub OAuth、真实邮件投递和实体手机设备未实测；GitHub 回跳使用显式站内 `next` 与 API/Web 测试覆盖，邮件在本地使用日志/测试替身，移动端为 Edge 390px 视口模拟。
- 链接“到期”通过 API 测试调整数据库时间验证；真实等待 1/7/30 天未进行。浏览器验证了创建、单项撤销、轮换、撤销后回到私密和旧链接失效。
- 举报与复核证据的最短必要保留期、争议材料范围、对外许可文本和法律复核仍是上线条件，已在隐私页第 08 节和本文档标注；本期不声称已完成法律确认。
- 个人 MCP 授权（Q08 后半）、发现/推荐/搜索/关注（Q09/Q10 后半及 M3）、社区原创动效包上传与文件清理（M5）、关注/通知/评论/项目展示（M6）没有在本期实现或验证，相关接口边界已保持独立，不把分享链接或站点 Cookie 当作用户授权。
- 管理后台列表按游标读取有限页，操作理由必填，跨页时用上一页/下一页，不提供批量处置或导出；这些不影响本期治理闭环。

## 下游可以开始的任务

- **M3 品牌首页与个性化发现** 可以开始。复用 `GET /api/works`、`GET /api/works/:id`、`GET /api/profiles/:handle` 和 `CommunityAccessService` 的统一公开判定；所有候选 ID 在输出前必须再次经过公开/管理状态校验。首次公开时间 `firstPublishedAt` 和稳定 ID 可用于时间倒序分页；公开字段白名单与 `/u/:handle` 可直接用于作者卡。社区精选、推荐理由、搜索索引和发现页布局留给 M3，不要把 M2 的 `noindex` 策略直接视为上线 SEO 策略。
- **M4 个人 MCP 只读授权** 可以与 M3 并行开始。复用 M1 的不可变版本、稳定 `entryKey`、`WorkVersion` 和合集版本，以及 M2 的条目有效性/版本来源判定；必须新建独立的 `PersonalGrant`/`GrantedEntry` 与 OAuth 授权流程，不能把 `ShareGrant`、分享令牌、浏览器 Cookie 或公开状态当作用户授权，不能返回私人备注、源码或未批准版本。Q08 的个人 MCP 独立性仍待 M4 验收。
- **M5 原创动效与包文件** 需新增独立私有包存储、校验和隔离执行；M2 的 `Report`、`WorkAppeal`、`ModerationLog` 和冻结衍生机制可复用，但不要把社区预设/合集当作已具备包文件清理能力，Q20 的文件清理重试仍待 M5。
- **M6 关注、通知与项目展示** 等 M3 和 M5 的对应能力接入后再开始；M2 的主页关闭、作品撤回、隐藏和注销语义应作为其可见性复查的上游规则。
- 共享文件提醒：`packages/api/src/app.module.ts`、`assets.module.ts`、`assets.service.ts`、`admin/admin.module.ts`、`admin/admin.controller.ts`、`packages/web/lib/i18n.ts`、`next.config.ts`、`components/admin/AdminShell.tsx`、`app/(site)/privacy/PrivacyView.tsx`、字体子集和文档索引都在多个阶段共用；M3/M4 开始前先读本交接，保留当前未提交工作区，按迁移顺序约定新文件，合并后由集成人重跑 `npm run check` 和对应真实浏览器验收。

## 交接结论

M2 的公开身份、三档可见性、仅链接分享、公开发布、复制与改编来源、许可、基础举报/隐藏/冻结/申诉/恢复/审计、双语隐私说明、功能开关和真实浏览器验收已经完整落地。M3 和 M4 可以在此基线上同时开展；进入 M3 前先保留当前工作区并确认新的数据库迁移编号不与 `20270103` 冲突。
