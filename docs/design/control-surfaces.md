# 控件底色与边框

[动效设计与验收标准](motion-quality.md) · [深浅色检查清单](control-audit.html) · [官方快照](../effects/official-snapshot.md)

控件默认用底色、间距和字重说明什么能点、什么可编辑、哪里显示结果。先在效果库看一整排，再到详情页检查按下、聚焦、错误、取消和完成时的变化。下方记录 2027 年 1 月 2 日的本地版本，线上以实际部署为准。

## 如何选择底色

1. **面板与操作键**　先选一层中性底板。浅色参考数字步进器的白底和浅灰按键，深色参考灰黑底和稍亮的按键。主按钮需要更强对比时，可参考磁吸按钮和提交按钮的实心填充。
2. **输入与选中**　用底色和图标共同提示状态。聚焦时只突出一层，检查输入元素的浏览器轮廓是否和父容器的高亮重叠。键盘操作仍应能辨认焦点，强制颜色模式下也要检查。错误需同时有文字或图标提示。
3. **危险操作**　长按删除在浅色舞台用白底、近黑文字和浅灰时长块，深色保留暗红底。按住才出现进度线，提前松开应回退，完成后显示对勾和撤销入口。减少动态效果时仍须按满设定时长。
4. **应该保留的线**　文件拖放区的虚线、目录树的层级线、标尺刻度和光圈叶片均传达信息。流光边框、玻璃边缘和重叠照片的白边参与造型。只在确认没有这些作用后移除常驻细线，同时检查阴影、伪元素和包裹层是否另画了一圈。

### 可复用色值

| 用途 | 浅色舞台 | 深色舞台 |
| --- | --- | --- |
| 控件底板 | `#FFFFFF` | `#2B2C32` |
| 步进器按键 | `#ECEEF2` | `#414249` |
| 输入聚焦底色 / 文字 | `#EEF1FF` / `#364DB6` | `#323750` / `#B6C3FF` |
| 输入错误底色 / 文字 | `#FFEDE9` / `#A93140` | `#4A2D34` / `#FFADB6` |
| 输入成功底色 / 文字 | `#DEF4E8` / `#096647` | `#203B31` / `#86EBBD` |
| 进度条轨道 | `#ECEEF2` | `#414249` |
| 正常进度 | `#147061` | `#71D9BB` |
| 超限进度 / 字数 | `#C33549` | `#FF917D` |
| 超限输入区 | `#FFEDE9` | `#412A2A` |

[control-surfaces.ts](../../packages/web/components/effects/control-surfaces.ts) 提供 `controlSurface`、`plainSurface`、`fieldColors` 和 `fieldText`。控件按需引用，主题跟随预览舞台的 `color-scheme`。详情页允许舞台独立切换，切勿只看系统主题。保留组件自己的强调色和状态语义。

详情页浅色舞台使用 `#E8E9EB`，与效果库浅色预览一致，白色控件和舞台背景之间保持清楚的分界。

修改共享的 `panel`、`Key`、`Switcher` 前检查所有调用方。优先让目标控件显式选用新样式。若移除 1px 边框，复核内容区宽度、滑块原点和点击范围。全局按钮样式会清零默认留白，必须查看实际计算出的内边距。

## 已完成的 20 项

下面的截图从左到右为改前、改后默认、操作过程和结果。图片取自本地效果库，不同列可能来自不同轮操作。按住删除的浅色版本另附对照。链接指向仓库中的动效定义，试玩时用同名 slug 打开 `/effects/<slug>`。

### 密码、复选框与提交

![密码、复选框与提交的实际画面与操作过程](assets/controls-1.webp)

| 动效 | 视觉变化 | 操作与结果 |
| --- | --- | --- |
| [密码显示切换](../../packages/web/content/effects/password-visibility/spec.ts) | 外层、密码区和眼睛按钮用三种底色区分 | 点眼睛逐字显示，按 Escape 重新遮住 |
| [描边勾选复选框](../../packages/web/content/effects/draw-checkbox/spec.ts) | 待办行留出 17px 内边距，勾选区用深浅差表现凹槽 | 点击和空格切换，检查对勾、删除线与状态文字 |
| [提交按钮三段变形](../../packages/web/content/effects/submit-button/spec.ts) | 实心按钮用底色反馈结果，移除外层描边阴影 | 重复提交只执行一次，查看等待、成功、模拟失败及复位 |

### 步进器、验证码、开关与删除

![步进器、验证码、开关与删除的实际画面与操作过程](assets/controls-2.webp)

| 动效 | 视觉变化 | 操作与结果 |
| --- | --- | --- |
| [数字步进器](../../packages/web/content/effects/number-stepper/spec.ts) | 加减键与数值区分层，禁用键降低明度 | 连续减到零，检查减号禁用和加号恢复 |
| [验证码输入框](../../packages/web/content/effects/verification-code-input/spec.ts) | 六格按空白、当前和填满状态换色 | 输入混合字符，只留下六位数字，退格后取消完成色 |
| [果冻开关](../../packages/web/content/effects/jelly-toggle/spec.ts) | 移除轨道描边，保留滑块阴影和拖动形变 | 拖过中点后松开，按空格切回 |
| [长按确认删除](../../packages/web/content/effects/hold-to-delete/spec.ts) | 浅色用白底、深色字和浅灰时长块，深色保留暗红底 | 提前松手或按 Escape 取消，按满后显示对勾，再撤销 |
| [可撤销删除](../../packages/web/content/effects/undo-delete/spec.ts) | 草稿与删除按钮分层，撤销时改用青绿色 | 移除条目后撤销，原位只恢复一份 |

![长按删除浅色按钮的两版配色和按住结果](assets/controls-hold-light.webp)

### 滑块、点赞与任务清单

![滑块、点赞与任务清单的实际画面与操作过程](assets/controls-3.webp)

| 动效 | 视觉变化 | 操作与结果 |
| --- | --- | --- |
| [分段滑块](../../packages/web/content/effects/segmented-slider/spec.ts) | 修正滑块横向偏移，选中档位用青绿色标识 | 拖到下一档，按 Home 和 End 验证两端留白一致 |
| [点赞粒子爆发](../../packages/web/content/effects/like-burst/spec.ts) | 空心爱心保留，点赞后胶囊底色转为玫瑰色 | 点击看粒子和计数，空格取消并清除粒子 |
| [弹性复选框](../../packages/web/content/effects/spring-checkbox/spec.ts) | 以底色区分空方框、已完成行和进度段 | 连续勾选两行，再用键盘撤回一行，核对计数 |

### 表单与标签

![表单与标签的实际画面与操作过程](assets/controls-4.webp)

| 动效 | 视觉变化 | 操作与结果 |
| --- | --- | --- |
| [浮动标签输入框](../../packages/web/content/effects/floating-label-input/spec.ts) | 标签与背景同步提示编辑、错误和已保存状态 | 空值回车看错误，填入示例邮箱后回车保存 |
| [输入错误抖动](../../packages/web/content/effects/input-error-shake/spec.ts) | 底色、图标和提示文字共同表达校验结果 | 空值点击触发错误，编辑后用回车提交含 @ 的示例 |
| [标签输入与删除](../../packages/web/content/effects/animated-tag-input/spec.ts) | 按底色区分标签和输入区，长标签可换行 | 输入后按 Enter，按 Backspace 和删除键分别移除标签 |

### 字数统计

![多行字数反馈的改前、改后与各状态画面](assets/controls-6.webp)

| 动效 | 视觉变化 | 操作与结果 |
| --- | --- | --- |
| [多行字数反馈](../../packages/web/content/effects/character-counter/spec.ts) | 输入区不加边框，用底色区分默认、聚焦与超限；5px 圆角进度条在超过 80% 后逐渐转暖，字数统计使用等宽数字并固定宽度 | 输入文字或表情核对字素计数，观察进度条转暖；超过上限后背景与字数同步转红，删回上限后恢复 |

### 工具、状态与列表

![工具、状态与列表的实际画面与操作过程](assets/controls-5.webp)

| 动效 | 视觉变化 | 操作与结果 |
| --- | --- | --- |
| [快捷键录制](../../packages/web/content/effects/shortcut-recorder/spec.ts) | 录制区改变底色，键帽保留底部阴影 | 录制 Shift + M，重新录制时按 Escape 保留旧值，再清除 |
| [双向单位换算](../../packages/web/content/effects/unit-converter/spec.ts) | 中性输入区与青绿色结果区随输入方向互换 | 输入 5.08 厘米得到 2 英寸，反向输入 3 英寸得到 7.62 厘米 |
| [快速跳页](../../packages/web/content/effects/page-jump/spec.ts) | 翻页键用独立底色，保留刻度和当前页标记 | 点下一页，再输入 9 按 Enter，检查页码与缩略图 |
| [状态徽标切换](../../packages/web/content/effects/status-badges/spec.ts) | 选中项用实色，阶段标记移动时使用柔光 | 从草拟切换到送审、通过，检查图标、颜色和建议 |
| [左滑删除行](../../packages/web/content/effects/swipe-to-delete/spec.ts) | 用 5px 留白分行，滑开后标题仍可见 | 左滑露出删除区，按 Escape 收回，再次打开并删除一行 |

## 下一轮候选

[下载离线检查清单](control-audit.html) 后在浏览器打开。可按优先级、名称、slug 或本次目录序号筛选。离线清单保留首轮范围，截图覆盖 200 个原有动效和 3 个本地示例，其中 22 个候选另有操作截图；本轮新增的字数统计对照见上节。清单序号只标识此次目录位置，固定档案号查[动效索引](../effects/effect-index.md)。

| 范围 | 项数 | 下一步 |
| --- | ---: | --- |
| 表单、搜索和列表 | 10 | 先解决输入时的双重焦点，再处理面板、输入框和按钮的多层描边 |
| 导航与操作按钮 | 13 | 检查菜单展开、工具条浮出和当前项切换 |
| 卡片与内容反馈 | 16 | 减少重复容器，保留信息分组和拖放提示 |
| 数据、日历和工具 | 19 | 简化外框，保留刻度、数据网格和选区 |
| 可选的舞台外框 | 19 | 仅在影响主体时调整 |
| 本轮已完成 | 20 | 回归时对照上面的关键帧 |
| 暂时保留 | 104 | 默认画面未见优先处理的问题，或线条本身有功能 |

前四行共 58 项，均为建议。上表合计 201 项，与当前目录一致。既有评级、站内实测状态与这份清单分别维护。另有 `native-switch` 和 `prism-orbit` 两个本地示例的卡片容器实测高度为零，详情页能显示。清单保留空白卡片以便复查。它们与 `react-switch` 均不计入上表。

### 优先的 10 项

| 动效 | 建议 |
| --- | --- |
| [搜索框展开](../../packages/web/content/effects/expanding-search/spec.ts) | 展开后外壳和输入框同时高亮。保留胶囊底色，聚焦时只强调一次。 |
| [多状态命令面板](../../packages/web/content/effects/command-palette/spec.ts) | 搜索框、命令按钮和面板多层描边。分出输入区与结果区，用实色标出当前命令。 |
| [折叠面包屑](../../packages/web/content/effects/folding-breadcrumb/spec.ts) | 每级路径和外层都画框。用文字层级区分路径，只给省略号和当前页底色。 |
| [多步骤表单](../../packages/web/content/effects/multi-step-form/spec.ts) | 选项与上一步、下一步按钮同样突出。用实色强调当前选项，弱化返回键和禁用态。 |
| [文件目录树](../../packages/web/content/effects/folder-tree/spec.ts) | 文件夹和文件都像独立按钮。保留树线和缩进，只给选中文件加底色。 |
| [嵌套回复树](../../packages/web/content/effects/reply-thread/spec.ts) | 标题、回复框和发送键多层描边。保留回复层级线，突出正在编辑的区域。 |
| [批注跟进](../../packages/web/content/effects/comment-feed/spec.ts) | 输入区和发送键各自描边。用内凹底色区分编辑区，有内容时再点亮发送键。 |
| [文内高亮检索](../../packages/web/content/effects/highlight-search/spec.ts) | 紫色输入底上仍有一圈描边。用中性底色衬托命中词和计数。 |
| [表格排序换位](../../packages/web/content/effects/sortable-table/spec.ts) | 表头按键和外框叠加。保留排序箭头和当前列底色，弱化未选列。 |
| [多选下拉框](../../packages/web/content/effects/multi-select-menu/spec.ts) | 触发按钮和展开菜单都有外框。用灰色底板与选中行区分，保留勾选标记。 |

## 可复制的优化提示词

以下以搜索框展开为例，供下一轮开发使用。

> 优化 FeelCurve 的 `expanding-search`。先在卡片和详情页保存收起、展开与输入截图。保留原有宽度、时长、预设和中英文文案。去掉常驻细线，用一层清楚的焦点提示替代输入框和外壳的双重高亮。浅色用白底，深色用炭灰底，检查放大镜、清空键和关键词的对比。中文输入法组字时不要触发搜索。按 Escape 清空并收起，把焦点还给放大镜。检查零时长、减少动态效果、窄屏和快速重复操作，交付前同步双语提示词与独立包。

## 验收与交付

- **画面**　在相同视口、主题和预设下比较 `/effects?q=<slug>` 与 `/effects/<slug>`。记录修改前后、动作中途和结果。检查中英文、窄屏、两端预设、参数上下限和减少动态效果。
- **操作**　用鼠标、键盘和模拟触屏完成表中的任务。检查取消、重复触发、焦点可见性和布局稳定性。特别检查滑块两端、左滑时的标题和输入时的双重轮廓。字数统计另核对深浅色、中英文、桌面与模拟窄屏，以及默认、输入中、临界、超限和恢复状态。
- **同步**　修改组件时同步双语提示词、依赖清单和必要的字体子集。更新独立包后，核对源码、样式、版本及 ZIP。离线预览的沙箱不允许原生表单提交，按钮和回车需分别验证。按[官方快照步骤](../effects/official-snapshot.md#修改并发布官方包)更新站点并执行[发布前检查](../operations/verification.md)。
- **本轮范围**　已在桌面 Edge 和模拟窄屏触控环境检查卡片和详情页。独立包在桌面浏览器离线试玩。未覆盖真机、读屏软件、强制颜色模式或生产部署。没有据此变更「已实测」标记。
