# 动效管理

[管理员手册](admin.md) · [内置动效](../effects/effect-management.md) · [V2 评级](../effects/effect-product-review.md) · [官方快照与执行边界](../effects/official-snapshot.md) · [设计验收](../design/motion-quality.md)

## 日常维护

从后台「动效管理」进入 `/admin/catalog`。按名称、档案号、slug 或标签搜索，点击等级筛选，点击表头按总分或单项分数排序。勾选多项可批量发布、下架或移入回收站。批量发布会发布选中项的现有草稿。

- **编辑与预览**　编辑页切换卡片和详情、中文和英文、深色和浅色，调整参数查看实时提示词。保存草稿只对管理员可见。确认后发布，访客刷新即可查看。未评级动效也可发布。删除后恢复为下架状态或原来的草稿，需另行发布。
- **更新与回滚**　在「源码」中上传相同 slug 的 ZIP，替换时沿用原有参数和文案。旧链接中的参数键与类型必须兼容。内置动效可切回内置组件。在「发布记录」中恢复旧版本到草稿后，核对并发布。评分单独保存。下架保留历史与收藏。
- **等级与代码来源**　列表和编辑页显示条目是官方还是用户，以及当前发布版本执行站点直出的官方代码，还是 iframe 中的上传包。官方条目被上传包覆盖后，显示覆盖提示和执行来源；发布记录里保留原始官方版本。恢复原始版本并发布后，回到官方直出。只有服务端初始化能设置官方等级，普通编辑和上传不能提升等级，也不能占用官方保留的 slug。
- **推荐和首页**　进入「推荐排序」拖动、点行号定位，或选择「按评级预排」，保存后生效。首页单独选择 8 个精选位，重复选择会交换位置。手机显示前 4 个。已下架项目会被过滤。
- **提示词**　在预览侧选择语言、技术栈和版本，依次匹配精确组合、技术栈、版本、语言通用模板。支持 `{{original}}`、`{{params}}`、`{{param.distance}}`、`{{checklist}}`、`{{files}}`、`{{dependencies}}`、`{{description}}`、`{{name}}`、`{{stack}}`、`{{variant}}`。整段替换时自动补上缺失的参数列表和验收清单。改造版的访客源码仅进入当前浏览器的提示词。内置生成器的特殊公式仍由程序控制，可用整段模板覆盖。

### 评级文档

从「评级文档」导出全部、选中或未评级条目。使用 UTF-8 编辑 Markdown 表格，保留标记、编号、slug 和版本。只填写六个 1–5 的整数、典型场景和中英文评语。单元格内竖线用 `&#124;`，换行用 `&#10;`。上传后核对逐项变化，再确认导入。支持原始 V2 文档中 `review:rows` 之间的现行行，评级说明、对照表及历史入口不会覆盖线上数据。总分、等级和降档标记自动计算。

缺行和完全空白的待评行保持原状。错误行或版本冲突会阻止整批写入。批次撤销也会检查每项版本。评级中的典型场景仅供管理，公开的 5 条场景在「适用场景」中维护。评分与「已实测」相互独立。

### 上传与更新动效包

已有内置条目可按[批量迁移说明](../effects/migrate-builtins.md)保留原地址、版本和评级。

参阅[动效包 V2 与本地开发](../effects/package-format.md)。支持 React 和原生 JavaScript 入口，旧版 ZIP 仍可上传。可用本地工具打入第三方库，在浏览器离线验证后上传。更新时默认保留后台配置，勾选同步可替换整套内容。使用「导出当前编辑包」带走当前文案与参数。

发布前核对许可、文件清单以及[动效设计与验收标准](../design/motion-quality.md)。发布的包可由访客下载。严禁放入凭据或私人文件。

### 官方条目可改字段

后台即时保存只接受展示和运营数据。保存官方条目时，API 以已保存内容为基础，只接收下列前端可维护字段，其他字段继续保留上一版：

- 可即时修改：中英文名称、短句、描述、标签、验收清单、阶段提示、适用场景、限制与提示、相关推荐、搜索词、SEO 标题与描述、提示词模板、实测状态与说明。
- 可即时修改：发布、下架、恢复历史版本、替换当前发布包、评级、推荐排序、首页精选。
- 必须改源码并重新构建：入口与源码路径、依赖和模块映射、运行时与生命周期、参数键、参数类型、范围、步进、默认值、包内参数预设、预览尺寸与缩放、分类、可执行代码。

请求里即使带了参数结构、包内预设、运行时版本或可执行字段，后台保存也会忽略这些结构改动。包内预设与展示用「适用场景」分开维护。需要更新官方代码时，走[官方快照和发布流程](../effects/official-snapshot.md)。

### 替换官方与审核用户包

在后台上传包覆盖官方条目时，确认框会说明当前发布将改用 iframe 沙箱执行。上传完成并发布后，条目等级仍是官方，当前代码来源显示为用户包；旧参数必须兼容。要回滚，在发布记录中恢复原始官方版本，再发布该版本，页面恢复到站点直出的官方组件。上传覆盖后的包也可以编辑和下载，但不能通过这个入口变成新的官方快照。

用户包的发布流程是上传、校验、编辑、试玩、发布。进入官方轨道需要先导出当前包，由维护者把源码和许可放进官方动效仓库，经代码审核后生成快照并重新发布站点。后台的等级字段和普通 API 不执行这个升级。

用户包在效果库先显示封面。悬停、进入视口或交互后才创建 iframe，默认同页最多两个。包体超过配置预算时只显示封面、包体大小和超限提示，详情页仍可加载；预算和并发数见[渲染与缓存配置](../effects/official-snapshot.md#列表预算与懒加载)。封面失败时显示占位，可在条目操作中重试封面生成。

## 首次部署

1. 备份 SQLite 数据库。先生成 API 的 Prisma Client 并构建 API。上传包保存在 `CATALOG_DIR`，生产默认 `/opt/feelcurve-data/catalog`，为 API 服务账号设置读写权限。与数据库一起备份及恢复，禁止直接暴露目录。当前使用单 API 进程。
2. 首次在已有数据库执行以下命令。初始化在同一事务中创建表并写入当前 202 个公开官方条目（201 个原生动效和星轨宝石）、11 条历史记录、旧版对照和首页精选。`native-switch`、`react-switch` 两个本地验收示例不写入种子。重复运行会拒绝覆盖已有目录。

```powershell
npm run prisma:generate --workspace @feelcurve/api
npm run build:api
npm run catalog:seed --workspace @feelcurve/web -- --db="D:\data\feelcurve.db"
```

Web 与 API 分开部署时，在有源码和依赖的本地机器用 `npm run catalog:seed --workspace @feelcurve/web -- --export=D:\data\catalog.json` 生成文件。传到服务器私有目录，随 API 部署 `scripts/init-catalog.cjs`、`prisma/changes/20270101_catalog.sql`。在 API 工作目录执行以下命令。

```sh
node scripts/init-catalog.cjs --seed=/opt/feelcurve-data/catalog.json --db=/opt/feelcurve-data/feelcurve.db
```

3. 重启 API，确认 `GET /api/effects/catalog` 返回 `initialized: true`。Web 服务设置 `CATALOG_API_ORIGIN=http://127.0.0.1:3001` 指向内部 API，继续按现有方式配置浏览器端 `NEXT_PUBLIC_API_URL` 和 CORS。构建 Web 时保留 `prebuild` 生成的 `public/demo-runtime/`。在现有 HTTPS Nginx 配置的 `/api/admin/` 段加入 `client_max_body_size 20m;`，检查后重载。保留现有证书和安全头。
4. 登录核对目录、评级、推荐、首页、公开详情和 MCP。后续更新不再执行初始化。数据库保存发布版本和评分，运行时不会回写 Git。仓库中的 README、离线截图页和内置文档继续记录源代码版本。动态文案中未打包的生僻字使用系统字体回退。

### 已有目录新增官方快照条目

用于已经初始化过的数据库补入新上线的官方包。先备份数据库，部署包含当前 `scripts/init-catalog.cjs` 的 API。在有源码和依赖的本地机器重新导出种子：

```powershell
npm run catalog:seed --workspace @feelcurve/web -- --export=D:\data\catalog.json
```

把种子传到服务器私有目录，在 API 工作目录执行。`--sync-official` 可以接受逗号分隔的多个 slug；本次只需要补星轨宝石：

```sh
node scripts/init-catalog.cjs \
  --seed=/opt/feelcurve-data/catalog.json \
  --db=/opt/feelcurve-data/feelcurve.db \
  --sync-official=prism-orbit
```

同步只插入数据库中不存在的官方条目，已有的 201 项、历史记录和运营修改不会被覆盖；重复执行会返回已存在并跳过。档案号必须与种子一致且未被占用，否则整个事务回滚。完成后重启 API，让公开目录缓存和可在线 slug 重新加载，再发布 Web；核对 `/api/catalog`、`/catalog.json` 和效果库均为 202 项。不要在已有目录上重新执行初始化。

## 本地浏览器验收

仅使用独立的临时数据库和目录。初始化后创建管理员，在临时目录保存脚本生成的 `account.json`。设置 `VERIFY_BASE` 和 `VERIFY_API` 为本机 http://127.0.0.1 的对应端口，`VERIFY_CATALOG_TEMP` 指向该目录，`VERIFY_DISPOSABLE=1`，执行 `node packages/web/scripts/verify-catalog.mjs`。脚本会发布示例、修改评分、调整首页、替换再恢复内置动效，最后将示例下架。运行时使用空的测试目录和新初始化的数据库，不要对生产服务执行。
