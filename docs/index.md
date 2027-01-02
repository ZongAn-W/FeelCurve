# FeelCurve 文档导航

第一次运行项目，从[本地启动](../README.md#本地运行)开始。试玩、调参、复制提示词和 MCP 查询只需启动 Web。登录、收藏、点赞、使用统计和管理后台还需要 [API 与 SQLite](../packages/api/README.md)。

[中文 README](../README.md) · [English guide](../README.en.md) · [贡献指南](../CONTRIBUTING.md) · [安全反馈](../SECURITY.md) · [变更记录](../CHANGELOG.md)

## 选动效与查评级

- **控件底色与边框**　[配色与公共样式](design/control-surfaces.md#可复用色值) · [前期 20 项](design/control-surfaces.md#前期完成的-20-项) · [本轮 77 项检查记录](design/control-surfaces.md#本轮检查记录) · [优化提示词](design/control-surfaces.md#可复用的优化提示词) · [验收与交付](design/control-surfaces.md#验收与交付)。两轮共优化 93 项。下载[离线清单](design/control-audit.html)可单独查看本轮调整的 73 项或保留边界的 4 项。

- **试玩四批改版**　[32 项试玩入口与关键帧](design/motion-quality.md#四批动效试玩) · [复查步骤](operations/verification.md#四批动效回归)。可以按操作、画面或数据场景选例子，点开卡片后在详情页比较默认档与两侧预设。

- **查当前目录**　[动效索引](effects/effect-index.md) · [动效管理](effects/effect-management.md)。索引、README 分类列表和验收范围号从注册表生成，固定档案号、序号和下线规则见管理说明。
- **查评分和应用场景**　[201 项动效评级 V2](effects/effect-product-review.md) · [双语离线截图版](effects/effect-product-review.html) · [V1 存档](effects/effect-product-review-v1.md)。在本地浏览器打开 HTML，按 S、A、B、C、D 级筛选，按应用广度、制作精良度、调参丰富度、视觉吸引力、创意与辨识度、接入便利性或参数数量排序。
- **看 32 项复评**　[前后分数与判断依据](effects/effect-product-review.md#四批动效复评) · [离线画面对比](effects/effect-product-review.html#reviewed)。在离线页选「本轮复评」，可按批次筛选、按提分排序。
- **看原 D 级的 13 项改动**　[复评记录](effects/effect-product-review.md#本轮升级) · [逐帧对照](effects/effect-product-review.html#upgraded)。在离线页选「原 D 级」，点每张图下方的按钮切换旧版和新版关键帧。
- **查目录变动**　[本轮下架、合并和保留的内容](effects/catalog-changes.md)。11 个旧入口保留在[历史评分](effects/effect-product-review.md#历史评分)，不计入现行分布。
- **查收录范围**　[动效目录](../README.md#动效目录) · [注册表](../packages/web/content/effects/registry.ts) · [候选清单](effects/effect-roadmap.md)。四批 [Effect Atlas 动效](effects/effect-atlas.md)共 12 项，评级编号为 201–212，离线版可筛选「Effect Atlas 新增 12 项」。
- **试玩和分享**　按[磁吸按钮示例](../README.md#试试磁吸按钮)调参，在新窗口打开参数链接，对照参数和提示词。

## 开发与发布

| 任务 | 先看 | 完成时核对 |
| --- | --- | --- |
| 开发用户生态 | [个人空间、社区与 AI 工作流设计](product/user-ecosystem.md) · [分阶段开发 Prompt](product/user-ecosystem-prompts.md) · [术语表](../GLOSSARY.md) | 先查阶段与验收编号，再核对公开范围、版本来源、登录回跳和个人 MCP 授权。文档描述规划，现行接口以实现为准 |
| 设计、优化或复评动效 | [动效设计与验收标准](design/motion-quality.md) · [DawnUI 对照图](design/motion-quality.md#对照样例) | 默认构图、造型与层次、操作响应、确认与收尾、默认值与适配，附卡片和详情页操作证据 |
| 新增或引入动效 | [新增动效](effects/adding-an-effect.md) · [引入外部作品](effects/importing-an-effect.md) · [动效管理](effects/effect-management.md) | 两个 Web 注册表的顺序、固定档案号、API 目录、搜索、预设、双语验收清单、许可和自动生成的索引 |
| 修改界面和文案 | [文案规范](design/copywriting.md) · [标题试调页](design/hero-layout-playground.html) | 中英文和深浅主题，按范围[重建字体](../README.md#字体子集重建)或[重录演示](../README.md#重录首页演示视频) |
| 接入编程助手 | [MCP 安装](mcp.md) · [工具、输入输出与错误](mcp/mcp-protocol.md) · [直接读取目录](../README.md#编程助手读取动效) | 搜索用途或动效意图，返回 `description`、`tags` 和完整 `scenarios`，再获取参数和预览地址 |
| 理解架构和配置 | [系统架构](architecture/architecture.md) · [数据流与统计链路](architecture/data-flow.md) · [环境变量](../README.md#环境变量) | 构建与运行时配置、Web 和 API 的健康检查、统计数据去向 |
| 开发后端与管理后台 | [API 本地运行](../packages/api/README.md) · [HTTP 接口](backend/api.md) · [数据库](backend/database.md) · [管理员与统计](admin/admin.md) | 用临时库验证接口、权限和统计口径 |
| 测试与验收 | [验收说明](operations/verification.md) · [前 40 项与站点导航](operations/verification.md#前-40-项与站点导航) | 自动化测试、触屏、键盘、参数链接、减少动态效果及未测项 |
| 上线或回退 | [发布检查](operations/release.md) · [部署手册](../deploy/README.md) · [数据库升级与恢复](backend/database.md) | 分别核对 Web、API、数据结构和代理 |

## 专题与来源记录

| 主题 | 文档与适用范围 |
| --- | --- |
| 产品与搜索 | [SEO 升级计划](product/seo-upgrade-plan.md) 以当时的 25 项为基线。实施前核对现有路由和内容。 |
| 外部动效来源 | [夏夏动效引入](effects/xiaxia-motion-plan.md) · [Effect Atlas 引入](effects/effect-atlas.md)。记录选型、许可、交互差异和本地检查。 |

## 历史归档

- [早期动效升级方案](archive/effect-upgrade-plan.md) · [当次验收](archive/effect-upgrade-acceptance.md) 记录原有 15 项和新增 5 项的范围、命令与设备限制。
- [第 101 至 150 项](archive/effects-101-150.md) 保留该批选型和交互验收样例。
- [后台问题与验收记录](admin/admin-handoff.md) · [当时的接手提示词](admin/admin-agent-prompt.md) 记录 2026-12-30 的修复范围和未测项，现行后台说明见[管理员与统计](admin/admin.md)和[动效管理](admin/catalog.md)。
- [前端参考调研](design-references/2026-10-30/research.md) 保留 2026-10-30 的对比截图和页面改版观察。

历史数字和验收结论只适用于记录当时的版本。`live` 表示已进入仓库公开目录，线上可用性以发布版本为准。「已实测」需要真实项目的验收证据。

[代码许可](../LICENSE)和[文字内容许可](../LICENSE-CONTENT-CC-BY-4.0)分开适用。第三方代码和素材还需核对各自的授权。
