# 官方快照、渲染边界与缓存

[动效包 V2](package-format.md) · [后台手册](../admin/catalog.md) · [数据库维护](../backend/database.md) · [发布流程](../operations/release.md)

站点同时处理两类代码。官方包的代码进入站点构建，由站点当前安装的 React、Next.js 和 motion 编译；用户上传的包继续放在沙箱 iframe 里。判断当前执行哪条路径时，以**当前发布记录引用的包来源**为准，不只看条目最初的等级。

## 官方包与快照

官方源码保存在独立的 `feelcurve-effects` 仓库，使用 V2 包结构。站点仓库保存已经审核的输入：

- `packages/web/official-snapshot/snapshot.json`：来源仓库和提交号、包版本、格式版本、入口、运行时、内容文件、许可证摘要、文件摘要与包体上限。
- `packages/web/official-snapshot/packages/<slug>/`：对应版本的源文件、`manifest.json`、`content.json`、素材和 `LICENSE`。

快照保存源码和素材，不保存与某个 React 或 Next 版本绑定的浏览器 bundle。构建使用站点自己的依赖编译这些输入。构建检查会校验提交内的文件和摘要，不读取兄弟仓库，也不需要私有仓库凭据。

目前站点原有 201 个官方组件继续使用仓库内的原生实现。它们是当前官方构建实现，不删除，也不改注册表顺序；快照另外收录的新官方包由生成器创建按 slug 懒加载的入口。快照当前有 204 个包，其中 `prism-orbit`（星轨宝石）进入公开目录，公开动效共 202 项；`native-switch`、`react-switch` 只用于本地验收。数据库同时保留 11 条历史退役记录及其档案号。

### 修改并发布官方包

1. 在官方动效仓库修改源码和 `content.json`，固定依赖版本，更新包版本并提交。工作区必须干净，快照会记录提交号并拒绝未提交文件。
2. 在站点仓库生成和校验快照：

   ```powershell
   node packages/web/scripts/official-snapshot.mjs --generate D:\_projects\FeelCurve\feelcurve-effects
   node packages/web/scripts/official-snapshot.mjs
   ```

   生成结果必须进入代码评审。检查来源提交号、许可证、slug 唯一性、总包体预算和每个包的摘要。
3. 为新快照包生成按 slug 拆分的入口。原生注册的 201 个包继续指向现有组件，其他包进入生成的客户端或 DOM 适配模块。生成器同时改写 CSS 选择器、动画名和自定义属性，写入 `[data-official-scope="<slug>"]` 作用域，并拒绝 `@import`、`@font-face` 等会越过作用域的规则。

   ```powershell
   node packages/web/scripts/generate-official-loaders.mjs
   node packages/web/scripts/check-official-loaders.mjs
   ```

4. 提交快照、生成的模块和文案变更，运行站点完整检查并发布 Web。React 入口直接成为客户端组件，遇到错误时由动效错误边界接住；DOM、Canvas、WebGL 入口通过统一适配层接收 `update`、`dispose` 和卸载信号，服务端只输出稳定的占位容器。原生宿主带有 `data-official-native`，效果库卡片会为这类入口保留确定的 4:3 舞台高度。

Build 前的 `prebuild` 会再次校验快照和生成入口的指纹。代码、依赖、入口、运行时、参数键、类型、范围、步进、默认值、包内预设和生命周期改动，都必须完成上述改动并重新发布 Web。只改文案或运营数据不需要重新打包。

公开范围由 `content/effects/official-visibility.ts` 统一维护。`installedOfficialContent` 保留全部快照新增包供验收和生成加载器使用，公开目录、种子数据、站点地图和静态详情页只读取 `publicInstalledOfficialContent`。新增官方包时修改该清单，不要靠样式隐藏条目。仅在本地需要查看两个开关示例时，在构建前设置 `NEXT_PUBLIC_INCLUDE_OFFICIAL_SAMPLES=1`；生产发布不要设置这个变量。

### 已有目录新增官方快照条目

已经初始化过的数据库不会因 Web 发布或再次运行种子初始化而新增条目。先备份数据库并部署新版 API，再用当前源码导出的目录种子执行增量同步。命令会按列出的 slug 只插入缺失的官方条目，已有 slug 直接跳过；档案号取种子中的固定编号，编号被占用时整个事务拒绝写入并回滚。同步完成后重启 API，清空公开目录缓存并让保留 slug 生效。

```sh
node scripts/init-catalog.cjs \
  --seed=/opt/feelcurve-data/catalog.json \
  --db=/opt/feelcurve-data/feelcurve.db \
  --sync-official=prism-orbit
```

生成种子、部署顺序和验证步骤见[动效管理](../admin/catalog.md#已有目录新增官方快照条目)。

## 发布记录的代码来源

目录条目有 `origin`，包记录也有 `origin`。只有目录初始化脚本可以创建 `origin = "official"` 的条目和迁移包。普通上传、编辑和版本恢复不会接受客户端传入的等级值；`origin` 由 API 根据已有记录和服务端流程设置。用户上传不能把自己改成官方条目。

官方 slug 集合来自官方目录和快照。新建用户包不能占用这些保留 slug；已有官方 slug 上的后台上传属于官方条目的替换操作。用户包要进入官方仓库，需要先导出并审核，再由官方仓库提交、生成快照和重新构建，普通 API 不提供升级入口。

发布记录里的 `codeSource` 由当前引用的包决定：

| 当前发布记录 | 条目 `origin` | 当前执行 | 页面表现 |
| --- | --- | --- | --- |
| 没有用户包引用 | `official` | 官方构建代码 | 按 slug 加载站点模块，直接进入 React 树 |
| 引用用户上传包 | `official` | 用户包 | 沙箱 iframe |
| 恢复原始官方版本 | `official` | 官方构建代码 | 回到站点模块 |
| 普通用户上传 | `user` | 用户包 | 沙箱 iframe |

后台列表和编辑页显示条目等级、当前代码来源和覆盖状态。上传覆盖官方条目时，确认提示会说明将切换到沙箱执行；发布记录里可以恢复原始官方版本。恢复后仍需按正常发布流程发布该版本。

## 缓存与失效

- **官方页面**：构建时生成全部官方 slug 的页面，运行期按 60 秒后台刷新。页面不请求 `/demo-runtime/react.js`，不请求 demo 包接口，不创建 iframe。首屏使用构建元数据和稳定占位，不等待完整公开目录响应。
- **公开目录**：API 使用 ETag 和 304 复用目录响应，Web 端目录快照带有 `catalog` 标签并缓存 60 秒。发布、下架、修改评分、推荐或首页后，API 请求 Web 的 `/api/revalidate`。Web 端重新验证 `catalog` 标签、根布局、动效详情路径和站点地图。
- **内部通知**：Web 只接受 `Authorization: Bearer <REVALIDATE_SECRET>` 且常量时间比较。生产环境配置 API 的 `WEB_REVALIDATE_URL` 和 `REVALIDATE_SECRET`，与 Web 使用同一密钥，不要把该接口交给公网匿名访问。未配置密钥时接口保持关闭；通知未送达时依赖 60 秒缓存刷新。
- **用户包运行时**：每个版本有独立地址，例如 `/demo-runtime/react19.3.1-motion14.6.0-1/react.<hash>.js`。响应头为一年 `immutable`，同时保留 `nosniff`、CORS 和跨源资源策略。网站升级主应用依赖不会改写旧包的 `runtimeVersion`。没有该字段的旧包继续使用 `legacy-1`，V1 和 V2 仍可上传。
- **用户包静态文件**：编译后的 JS、CSS 和封面写入 `CATALOG_PUBLIC_DIR`，文件名为完整 SHA-256 加扩展名，默认地址是 `/api/effects/catalog/assets/<sha256>.<js|css|svg>`。可通过 `NEXT_PUBLIC_PACKAGE_ASSET_BASE_URL` 指向同内容的静态服务器或对象存储。公共响应头为一年 `immutable`，并保留 `nosniff`、`Access-Control-Allow-Origin: *` 和 `Cross-Origin-Resource-Policy: cross-origin`。文件名、目录和符号链接都经过校验，写入时检查摘要。
- **更新与删除**：内容变化会写入新文件名，目录和页面引用立即改为新摘要。移除目录条目只影响列表、详情和引用；旧直链以及已经进入浏览器或 CDN 缓存的字节仍可按 URL 读取。需要停止旧直链时，要从静态服务或对象存储删除对应文件并清理 CDN 缓存。旧 URL 不适合作为访问控制。

封面在 API 中由包摘要生成不含用户标签、脚本、外链和文本的确定性 SVG。普通 API 进程不启动浏览器，也不执行上传代码。生成失败会保存 `failed` 状态，后台可调用重试接口；目录使用本地占位，不阻塞列表。真实截图的隔离生成器不在本轮实现范围内。

## 列表预算与懒加载

效果库先显示封面或占位。只有悬停、进入视口或用户交互后，卡片才创建用户包 iframe。同页并发由 `PreviewSlots` 限制，默认 2 个。JS 与 CSS 的合计体积超过预算时只显示封面和包体大小，详情页再加载真实动效，并显示超限状态。

配置位于 Web 环境变量：

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `NEXT_PUBLIC_USER_PREVIEW_MAX_FRAMES` | `2` | 同一文档内最多同时存在的用户预览框 |
| `NEXT_PUBLIC_USER_PREVIEW_BUDGET_BYTES` | `900000` | 自动预览的 JS + CSS 原始字节预算 |

这些是公开变量，构建时写入客户端。修改后重新构建 Web。用户包仍在不开放 `allow-same-origin`、不开放任意网络请求的 iframe 中执行；沙箱不能限制全部 CPU 和内存消耗。
