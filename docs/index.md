# FeelCurve 文档导航

第一次参与项目，先按[本地运行](../README.md#本地运行)启动 Web。预览、调参、复制提示词和 MCP 查询都能单独运行。登录、收藏、点赞、使用统计与管理后台需要 API 和 SQLite。

## 按任务查找

| 要做的事 | 从哪里开始 | 如何确认完成 |
| --- | --- | --- |
| 试玩、调参、分享 | [磁吸按钮示例](../README.md#试试磁吸按钮) · [动效目录](../README.md#动效目录) | 新窗口打开参数链接，比较参数和提示词 |
| 接入编程助手 | [MCP 安装](mcp.md) · [工具输入输出与错误](mcp-protocol.md) · [直接读取目录和规格](../README.md#编程助手读取动效) | 搜索购物车数量，取出 `drag-stepper` 的参数和预览地址 |
| 理解系统与配置 | [架构](architecture.md) · [数据流与统计链路](data-flow.md) · [环境变量](../README.md#环境变量) · [English guide](../README.en.md) | 分清构建时配置、服务端配置和两套健康检查，能说明四种数据分别写进哪些表 |
| 开发后端、联调后台 | [API 本地运行](../packages/api/README.md) · [HTTP 接口参考](api.md) · [管理员与统计](admin.md) | 用临时库跑 API 测试，核对权限与统计口径 |
| 加入新动效 | [新增动效](adding-an-effect.md) · [引入外部作品](importing-an-effect.md) · [候选清单](effect-roadmap.md) | 检查两个 Web 注册表、API 目录、搜索、预设和双语验收清单 |
| 回归前 40 项与顶栏 | [交互验收步骤](verification.md#前-40-项与站点导航) | 核对触屏、键盘、参数链接和减少动态效果 |
| 改界面和文案 | [文案规范](copywriting.md) · [字体](../README.md#字体子集重建) · [录制](../README.md#重录首页演示视频) · [标题试调页](hero-layout-playground.html) | 核对中英文、深浅主题与适用的生成资源 |
| 提交改动 | [贡献指南](../CONTRIBUTING.md) · [安全反馈](../SECURITY.md) · [变更记录](../CHANGELOG.md) | 按改动范围运行检查，记录未测项 |
| 上线或回退 | [发布检查](release.md) · [部署手册](../deploy/README.md) · [数据库升级与恢复](database.md) | 分别核对 Web、API、数据结构和代理 |

[代码许可](../LICENSE)和[文字内容许可](../LICENSE-CONTENT-CC-BY-4.0)分开适用。第三方代码和素材还需查看各自的授权。

## 计划和证据

| 记录 | 适用范围 |
| --- | --- |
| [管理员后台剩余问题](admin-handoff.md) · [接手提示词](admin-agent-prompt.md) | 2026-12-30 本地复现、修复优先级、验收条件和发布前待核对项 |
| [动效升级方案](effect-upgrade-plan.md) · [当次验收](effect-upgrade-acceptance.md) | 原有 15 项和当时的 5 项交互。保留当时的命令、结果与设备限制 |
| [夏夏动效引入](xiaxia-motion-plan.md) | 分批记录来源、许可、交互差异和本地检查 |
| [SEO 计划](seo-upgrade-plan.md) | 以当时 25 项为基线的选题和方案。实施前先核对现有路由与内容 |
| [验收说明](verification.md) | 自动化检查、MCP 与复制计数的本地冒烟、浏览器回归和上线检查清单 |

`live` 表示动效已进入仓库的公开目录。线上是否提供该动效需要核对实际发布版本，标为「已实测」还需要真实项目的验收证据。修改接口、命令或统计口径时，同步改对应的当前指南。历史结果保留原日期和范围。
