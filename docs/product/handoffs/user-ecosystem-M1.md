# 用户生态 M1 私人预设与合集交接

**阶段与状态**　M1（T01–T05）已完成，未进入 M2。没有提交、推送、建 PR 或部署。

**仓库基线**　`D:\_projects\FeelCurve\aiprompt`，分支 `main`，基线提交 `f23cbb2`。开始时工作区有未提交的 `GLOSSARY.md`、`docs/product/user-ecosystem.md`、`docs/product/user-ecosystem-prompts.md` 和 `docs/index.md`，均已保留。开始前无用户改动落在代码或数据库上。本次新增均未提交。

## 完成内容

- **T01 数据层**　新增 `Work`、`WorkVersion`、`PresetSettings`、`CollectionEntry`、`PrivateNote`、`AssetIdempotency`，保留旧 `Effect`、`EffectFavorite`、`EffectLike`、目录与统计表。增量 SQL 为 [20270102_user_assets.sql](../../../packages/api/prisma/changes/20270102_user_assets.sql)。版本不可变，合集条目位置与目标版本唯一，备注按稳定 `entryKey` 保存。
- **T02 预设读写**　[资产服务](../../../packages/api/src/assets/assets.service.ts) 与 [控制器](../../../packages/api/src/assets/assets.controller.ts) 实现本人创建、列表、详情、版本历史、追加版本、恢复旧版、另存、影响查询、删除、备注读写和规格 metadata。服务端校验目标规格、完整参数、范围、步长、类型、技术栈、变体、语言；24 小时幂等、条件修订、冲突返回结构化信息；跨账号统一 `404 WORK_UNAVAILABLE`。规格清单由 [生成脚本](../../../packages/web/scripts/generate-asset-specs.ts) 从 Web 注册表生成至 [builtin-specs.generated.ts](../../../packages/api/src/assets/builtin-specs.generated.ts)，目录初始化后优先读取已发布 `CatalogItem` 内容。
- **T03 工作台、登录与个人空间**　[EffectView](../../../packages/web/components/detail/EffectView.tsx) 接入保存预设、登录回跳临时动作、表单二次确认、私有工作台恢复、新版本、另存、版本比较、恢复和修复锁定。临时动作只存当前标签页 `sessionStorage` 15 分钟，一次消费，退出清除，排除改造版源码。邮箱登录、注册切换和 GitHub 显式站内 `next` 已串联；服务端和客户端都拒绝外链、登录循环路径、反斜杠和控制字符。新增 `/me`、`/me/presets/[id]`、`/me/collections/new`、`/me/collections/[id]`。私有工作台不把参数写入地址栏；复制参数链接构造公开动效地址。规格变化时展示新增项、旧值和建议值，未确认禁用复制与导出并阻止静默保存。
- **T04 合集与收藏整理**　[CollectionEditor](../../../packages/web/components/assets/CollectionEditor.tsx) 支持元数据、添加动效默认设置或指定预设版本、重复拒绝、指针拖动与键盘排序、上移下移、场景、仅本人备注、有更新提示与改用最新版、整批保存、修订冲突时保留本地排序并可重新加载或另存为新合集。创建预设携带 `addTo` 与合集更新在同一事务内完成，冲突不残留孤立预设。`FavoritesView` 支持批量整理旧收藏到新合集或已有合集；取消收藏、删除合集都不删除预设。
- **T05 入口、开关与隐私**　[AccountMenu](../../../packages/web/components/site/AccountMenu.tsx) 增加个人空间入口；[AssetsFeatureProvider](../../../packages/web/components/assets/AssetsFeatureProvider.tsx) 按 API 配置隐藏入口和页面；[assets.config.ts](../../../packages/api/src/assets/assets.config.ts) 提供 `FEATURE_ASSETS` 服务端开关。`/me` 路径不进入第一方页面统计，[Analytics](../../../packages/web/components/analytics/Analytics.tsx) 在私有路由不渲染 Umami，公开入口到 `/me` 使用整页导航避免携带已加载脚本。双语隐私页新增私人预设、合集、备注、缓存、统计过滤、临时动作和删除说明；新增中文文案后已重新生成四个自托管字体子集。

## 接口、迁移与开关

- 完整接口表、字段、成功响应、错误码、幂等、删除占位和统计过滤见 [HTTP 接口参考](../../backend/api.md#私人预设与合集m1)。
- 数据表、增量升级、回退和注销联动见 [数据库说明](../../backend/database.md#20270102-私人资产迁移)。
- `FEATURE_ASSETS` 默认 `true`。设为 `false`、`off` 或 `0` 后，`/api/assets/specs/*` 和所有 `/api/me/*` 资产接口返回 `403 ASSETS_DISABLED`，页面入口隐藏、`/me` 页面显示关闭说明；既有动效库、游客调参、收藏、点赞、公开 MCP 和公共统计保持可用。
- 已有库升级：先停写并在线备份 SQLite，再在事务中执行 `20270102_user_assets.sql`。新库可直接 `prisma db push` 或建表。回退：恢复上一版 API 并保留新表，或停写后恢复升级前备份；不要只删表来冒充降级。旧 API 不认识新表时先暂停账号注销或保留 M1 API 处理联动。
- 规格变更流程：动效参数结构变化后运行 `npm run assets:specs --workspace @feelcurve/web`，再执行 API 与 Web 检查。保存版本的 `specRef`/`runtimeRef` 与旧快照始终保留，修复只能由用户确认后生成新版本。

## 自动化结果

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| Web 类型与单元测试 | `npm run check:web` | 通过：类型检查与 206 个测试，含文案门禁、新增 `assets.test.ts`、`asset-specs.test.ts` |
| API 构建与全量测试 | `npm run check:api` | 通过：Prisma Client、Nest 构建和 69 个 API 测试（含新增 4 个资产测试文件） |
| 迁移结构回归 | `node --test tests/assets-migration.test.cjs` | 通过：旧库副本升级后表结构/索引/外键与新库一致；旧用户、历史投稿、收藏、点赞和时间戳不变 |
| 目录规格变化 | `node --test tests/assets-catalog.test.cjs` | 通过：同 slug 新增参数产生新 `specRef`，恢复与追加返回 `SPEC_CHANGED`，旧快照保留；下架后 `currentTarget.available=false` 且禁止写入/恢复 |
| 收藏取消独立性 | `node --test tests/assets-favorite.test.cjs` | 通过：取消旧收藏后已有合集与条目保留，收藏列表清空 |
| 真实浏览器验收 | `npm run verify:m1-assets --workspace @feelcurve/web` | 通过：`ok: true`，详见下方环境与证据 |
| 变更范围门禁 | `npm run check` | 通过：按改动选择 web、api、docs、build，全部在 171.5s 内完成；执行时设置 `FEELCURVE_NEXT_DIST_DIR=.next-m1`，未覆盖已有 `.next` 服务；日志在 `output/m1-acceptance/final-check.log` |

## 验收清单（Q01–Q06、Q20 本期范围）

| 编号 | 状态 | 环境、操作与证据 |
| --- | --- | --- |
| Q01 | 通过（本地可验证范围） | 真实无头 Edge 访问工作台：游客复制默认提示词、复制参数链接、调好六个参数后点保存，跳到登录页；登录页 GitHub 按钮和注册切换均带显式站内 `next`，注册页切回登录仍保留；邮箱登录后回到工作台、恢复完整设置并停在保存确认弹窗，未自动写入。无目的邮箱登录仍回 `/`，按约定待 M3 切换发现页。GitHub 真实 OAuth 未配置凭据，已通过 API 模拟 GitHub 回调测试和登录链接检查，真实外部授权未测。 |
| Q02 | 通过 | 新浏览器上下文登录同账号打开 `/me/presets/:id`，六个参数、`vue`、`compact`、`zh` 逐项一致；地址栏无参数；切换界面英文后控件仍保持保存值，提示词语言仍为中文；复制出的提示词含 Vue 3、140px、8px、刚度 260、阻尼 20、1.03 和「光晕：不要做」。 |
| Q03 | 通过 | 同名另存得到不同 ID；双击与同键重试只写一次；相同键换内容 `409 IDEMPOTENCY_CONFLICT`；两设备同修订更新只有一个成功；恢复旧版新增版本且旧快照不变；真实浏览器完成另存新版本、比较 140/150 与恢复为 v3。 |
| Q04 | 通过 | 动效默认项与固定预设版本加入同一合集、同版本重复被拒、不同预设版本并列；指针拖动与键盘方向键排序；备注保存且跨版本保留；取消旧收藏不影响合集；两个合集引用同一动效互不影响；删除一个合集不影响另一合集、预设和收藏。 |
| Q05 | 通过（真实浏览器夹具 + 自动化逻辑与 API） | 单测覆盖新增参数默认值、越界、步长不符、类型变化、删除/改名未知键、规格标识变化、运行时实现变化和目标不可用；API 测试覆盖同 slug 规格变更、旧快照保留、恢复/追加 `SPEC_CHANGED`、下架后读取旧快照但拒绝写入与恢复；副本与恢复均新建记录，不覆盖原版本。真实浏览器夹具验证了规格变化面板、旧值/建议值、复制与导出锁定、确认后保存新版本并解除锁定；未对真实目录执行破坏性下架或替身替换，步骤和截图见下方「补充夹具」。 |
| Q06 | 通过 | 独立浏览器上下文登录乙，访问甲的 `/me/presets/:id` 只显示通用不可用页，HTML 不含甲标题或参数；乙复制 Cookie 调 API 返回 `404 WORK_UNAVAILABLE`；API 全量测试覆盖读作品、版本、备注、写入、新增到他人合集均不可见且不泄露内容；退出后旧会话失效测试沿用现有认证回归。 |
| Q20 | 通过（M1 范围） | 新库与旧库副本升级结构一致，旧收藏/点赞/目录/历史投稿保持；关闭 `FEATURE_ASSETS` 后资产接口 `403`、入口与页面关闭，公共收藏/点赞/目录/复制仍可用；注销级联清除本人作品、版本、备注、幂等记录和旧收藏，其他账号不变；旧动效库、详情调参复制、收藏页、公共 MCP 的 Web/API 全量测试通过。M1 没有分享链接、个人 MCP、上传文件或代码清理，相关子项不属本期；文件清理重试和恢复演练在 M2/M4 补测。 |

## 本地验收环境

- Web：`http://127.0.0.1:3422`（Next 生产构建，构建目录 `.next-m1`），API：`http://127.0.0.1:3421`，健康检查 `http://127.0.0.1:3421/api/health`。
- 验收数据库为一次性本地文件 `D:\_projects\FeelCurve\aiprompt\output\m1-acceptance\m1.db`（已被 `.gitignore` 忽略），日志 `api.log`、`api.err.log`、`web.log`、`web.err.log`、PID 文件均在同一目录。原 3000/3001 服务没有被停止或改写 `.next`。
- 浏览器验收截图在 `D:\_projects\FeelCurve\aiprompt\output\m1-acceptance\screens\`，共 13 张，覆盖游客工作台、保存恢复、私有预设英文、版本比较、移动端私有工作台、合集编辑、冲突、另存合集、合集移动端、个人空间浅色/深色桌面与移动端，以及规格修复面板 `12-spec-repair.png`。
- 当前临时验收账号由一次性数据库准备（甲、乙），交接文件不复制密码。重新运行脚本前使用 `docs/operations/verification.md#m1-私人资产生命周期验收` 的命令和独立临时账号。

### 补充夹具

Q05 的浏览器修复面板使用一次性数据库夹具验证：直接在临时库插入一条甲所有、带旧 `specRef` 且含越界值和缺失参数的预设版本，再用真实浏览器打开私有预设页。页面显示「当前动效规格有变化」、旧值/建议值表和「确认修复」按钮；复制与导出被禁用；点击确认修复后打开保存对话框，保存后新增合法版本（`220 / 1.03 / glow=true`）且复制恢复可用，旧版本仍保留 `999 / 1.031`。截图见 `12-spec-repair.png`。该夹具在验收后已从临时库删除，不在仓库内保留；可重复的对应断言在 `packages/web/tests/assets.test.ts` 与 `packages/api/tests/assets-catalog.test.cjs`。

## 设计偏差与理由

1. 新增模块使用 `Work.kind`（`preset` / `collection`），ID 使用不可猜的前缀随机串（`pre_`、`col_`、`ver_`、`ent_`）。`visibility` 固定为 `private`，`draftVersionId` 与 `publishedVersionId` 已预留，但 M1 不实现发布、分享和读取权限投影。
2. 规格校验没有在 API 进程里直接读取 Web TypeScript 注册表，而是从同一注册表生成静态规格清单；目录初始化后优先解析 `CatalogItem.published` 的当前参数结构。这保持独立部署时无跨 workspace 运行时依赖。
3. M1 的删除是事务内删除作品并保留合集不可用占位，没有启用软删除或回收站；`deletedAt` 字段保留给后续阶段。占位条目在后续合集保存时用 `placeholder` 目标原样保留，避免静默丢失。
4. 备注独立于版本快照和接口写操作，按 `Work + entryKey` 保存，不进入合集版本请求、复制结果、提示词或未来公共投影；修改备注会更新作品 `updatedAt`，但不增加版本修订，避免与合集排序冲突。
5. 功能开关采用单环境变量 `FEATURE_ASSETS`（服务端公开配置），没有在 M1 引入完整的功能开关框架；页面和 API 都读取同一配置。`/me` 任务没有加入主导航栏，入口在头像菜单，符合“只展示已经可用入口”的约束。
6. 中文文案新增后重新生成字体；首页工作台和磁吸 Demo 文案/布局未改，因此没有重录演示视频。

## 下游（M2）可复用接口与注意事项

- **可复用**：`AssetsService` 的归属查询、完整预设/合集快照、`Work` 与不可变 `WorkVersion`、`specRef`/`runtimeRef`、幂等记录模式、条件修订冲突、删除影响、占位条目和规格变更判定；`AssetSpecRegistry` 统一解析当前目录规格；`/api/me/works/:id` 与 `/versions` 的本人投影可作为公开投影的输入，但**不能直接对外复用**。
- **M2 需要新增**：`CreatorProfile`、`Distribution`、`ShareGrant/ShareEntry`、公开作品投影和统一访问判定；公开读取必须重新检查作者状态、版本状态、依赖许可和处置状态，不能只按 `visibility` 字段返回。现有 `/me` 接口只用当前用户 `ownerId` 过滤，尚无公开解析入口。
- **版本与占位**：公开合集应引用固定版本；M1 的 `CollectionEntry.settingsSnapshot`、`targetKey`、`entryKey`、`targetPresetVersionId` 已为逐项授权、分享撤销和复制合集准备。删除预设后条目保留快照且 `targetPresetVersionId` 置空，M2 可在此基础上返回受限占位，不能回显已删除内容。
- **需要扩展的注销处理**：M2 新增分发、分享、个人授权后，要在同一注销事务中撤销并清理这些记录，并在旧 API 回退时保留 M1 关系清理；M1 的外键级联只覆盖当前已建表。
- **不应提前做**：公开分发、仅链接分享、发现页、历史记录、个人 MCP、社区上传与原生动效、通知、举报和治理均未实现，留给后续阶段。

## 未测项与限制

- 真实 GitHub OAuth 外部授权和回调未在本机配置凭据；API 模拟回归与显式回跳链接已测。微信等额外身份方不在本期。
- 真实移动设备、Safari/Firefox 触屏与屏幕阅读器未测；本机用 Edge 无头浏览器覆盖 360/390px 视口、触屏语义控件、键盘排序、减少动态效果和深浅主题。
- Q05 的 UI 修复夹具为一次性数据库本地验证，未保存为仓库内可重复脚本；逻辑与 API 断言已自动化。公共目录真正下架/替换同名替代物的操作未对真实目录执行，只在临时数据库中演练。
- 已提供 `output/m1-acceptance/screens` 的截图证据；没有录屏。截图与临时数据库不提交、不放进 Web 静态目录。
- 现有历史验证脚本 `packages/web/scripts/verify-copies.mjs` 仍在期待旧的复制上报字段集合，未作为本次 M1 门禁；游客复制和参数链接由本次 `verify-m1-assets.mjs` 真实浏览器步骤及 Web/API 全量测试覆盖。

## 交接结论

M1 的私人预设、不可变版本、有序合集、仅本人备注、登录回跳恢复、旧收藏批量整理、功能开关、隐私说明、管理入口与自动化/浏览器验收已完整落地。M2 可以在本基线继续，先复测 M1 的创建、版本、删除和两账号隔离，再扩展主页、公开/仅链接分享与改编；不要让 M2 直接复用 `/me` 响应作为公开响应。
