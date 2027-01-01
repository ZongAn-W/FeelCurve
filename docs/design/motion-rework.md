# 八项动效改版与验收记录

[设计与验收标准](motion-quality.md) · [初次对照](motion-quality.md#对照样例) · [离线截图版](../effects/effect-product-review.html) · [本批复评与画面对照](../effects/effect-product-review.html#motion-rework)

在效果库用表中的英文标识搜索，先操作卡片，再进入详情页。每张图从左到右为改前、新默认画面、交互细节、操作结果。前两列采用相同的视口和裁切尺寸。后两列选取有代表性的状态，包含取消和再次操作。

## 物件与手势

![夜场通票、绿铜灯罩、八叶光圈和纸扇色卡的改前、改后及操作关键帧](assets/motion-rework-1.webp)

| 动效与参照 | 默认画面和操作变化 | 本次检查结果 |
| --- | --- | --- |
| `tear-off-ticket` · Tear Pass | 保留夜场票花纹，条码移到主票，撕拉方向放在票根上。拖动时主票反向倾斜，撕下后盖章 | 同样右拉 64px，票根中心由约 5px 改为约 60px。47px 松手复原，48px 松手脱离。越线回拉或按 Escape 可取消，回车可复原 |
| `pull-cord-switch` · After Hours | 保留绿铜灯罩，绳子移到灯泡右侧，固定上端。手柄随斜拉偏移，松手摆回，暖光照到背景 | 默认下拉 35px 保持原状态，36px 切换。向右 42px、向下 52px 时绳端偏转，按 Escape 后收回且不切换 |
| `aperture-control` · Aperture | 详情页镜头从 116px 放大到 246px，八片叶片围成可变孔径。新增环形刻度，保留滑杆 | 拨动刻度可到 f/8，拖动中按 Escape 退回 f/4。滑杆按 Home 和 End 分别到 f/2 和 f/8，读数和孔径同步 |
| `color-fan` · Swatch Fan | 由单色块改为分段色阶，围绕金属铆钉开合。横滑预览，松手确认，点色号复制 | 点铆钉收放，横滑到紫色显示 `#9255DC`。键盘首尾选色、复制内容和扑克牌预设均已检查 |

## 确认与连续变化

![星级评分、黑胶唱片、日出时钟和收藏书签的改前、改后及操作关键帧](assets/motion-rework-2.webp)

| 动效与参照 | 默认画面和操作变化 | 本次检查结果 |
| --- | --- | --- |
| `star-rating` · Star Dust | SVG 星形支持半星填色。分别标出预览和已评分，松手时选中星下压、弹起并散出光点 | 第五星左半区预览 4.5，确认后移出仍为 4.5，按向右方向键调至 5。减少动态效果时保留读数和状态 |
| `vinyl-player` · Vinyl Scrub | 放大盘面，保留日落标签，增加轴承、唱针和计时。转动唱片可调整模拟进度 | 暂停时顺时针拖四分之一圈，唱片转过 90°，未误触播放。键盘可调整进度，暂停刹停后读数稳定。全程无音频 |
| `sunrise-clock` · Daylight | 07:00 能看见完整太阳。向上拖动时太阳沿弧线移动，天色、云层和倒影联动 | 上拖约三小时再取消回到 07:00，继续上拖到 12:00 封顶。方向键可逐小时调整 |
| `bookmark-toggle` · Bookmark | 放大丝带轮廓。收藏时向上填色，轻微倾斜后落下并显示勾号，取消后恢复轮廓 | 键盘可切换。首次并发测试有一次模拟轻触未检测到变化，随后两次脚本复测及单独连续 8 次触控模拟均通过 |

## 卡片与适配

![390px 视口下英文浅色卡片的默认画面](assets/motion-rework-cards.webp)

桌面 Edge 检查中文深色详情页、英文浅色窄屏详情页和卡片。390px、561px 视口下检查卡片控件边界，另用移动设备模拟检查触控与减少动态效果。八项均检查两侧预设、默认档、数值参数边界和重置。此次记录不覆盖手机真机、其他浏览器内核、读屏软件或外部项目接入，改版时保留了实测状态和评级分数。

## 设计来源

参考清晨方白晓的 [DawnUI 组件页](https://dawnui.csuyincs.dpdns.org/components/)和仓库版本 `8fd35e2f`。对照[票根、拉绳、色卡和评分](https://github.com/csuyincs-creator/dawnui/blob/8fd35e2f2f5aabe669dff3bb50e35258b23e8105/lib/set-14-site.js)、[唱片](https://github.com/csuyincs-creator/dawnui/blob/8fd35e2f2f5aabe669dff3bb50e35258b23e8105/lib/set-06.js)和[日照](https://github.com/csuyincs-creator/dawnui/blob/8fd35e2f2f5aabe669dff3bb50e35258b23e8105/lib/round/scale.js)的交互实现，光圈和书签参考演示画面。组件沿用 FeelCurve 的 React 接口和参数，重新绘制图形并实现交互，无需加载 DawnUI 脚本或远程素材。[DawnUI MIT 许可](assets/DawnUI-LICENSE.txt)
