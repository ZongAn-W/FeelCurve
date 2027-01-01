# 第四批动效改版 · 时间与数据

[设计与验收标准](motion-quality.md) · [上一批改版](image-editing.md) · [离线截图版](../effects/effect-product-review.html) · [本批复评与画面对照](../effects/effect-product-review.html#time-and-telemetry)

在效果库搜索「时间与数据」或 `Time and telemetry`，可在一页操作本批八项。下图每行从左到右分别为改前、新默认画面、操作中途和操作结果。前两列保留相同的视口和裁切范围，后两列包含不同操作以便检查回退和重复输入。

## 时间与场景

![时分微调、跨月选区、配送时间线和房间预设的改版对比](assets/telemetry-1.webp)

| 动效与 DawnUI 参照 | 设计变化 | 本次检查结果 |
| --- | --- | --- |
| `time-adjuster` · Detent Stepper | 时分分列，增减时数字沿相反方向滚动。上下拖动数字可以连续预览 | 从 07:55 增加 5 分钟到 07:00，小时不变。23 时向上拖两档，Escape 回到 23，松手提交则到 01 |
| `date-range-picker` · Fare Calendar | 用 1 月 25 日至 2 月 7 日两周示范跨月。色带逐行连接起止日，选择期间可预览 | 2 月 7 日反选到 3 日为 5 天。方向键向上预览一周，Escape 恢复原区间。2 月 2 日反选到 1 月 30 日为 4 天。天数含首尾，住宿晚数需另算 |
| `event-timeline` · Day Timeline | 将三个节点放进配送地图，车头随方向改变。车与路线同步移动，接近目标时切换状态 | 从 08:00 到 17:00 显示已送达，快速回切到 12:00 后停在中点，显示运输中 |
| `scene-presets` · Sun study | 绘制窗景、吊灯、吊扇和家具。预设同时改变天色与设备状态，手动操作保留窗景 | 切到夜间，灯灭、扇停。单独开灯后显示自定义，风扇保持关闭。再开风扇仍保留夜景 |

## 数据与仪表

![周期柱状图、四维雷达图、存储配额和雷达扫描的改版对比](assets/telemetry-2.webp)

| 动效与 DawnUI 参照 | 设计变化 | 本次检查结果 |
| --- | --- | --- |
| `period-bars` · Energy Bars | 六根柱共用基线和上限。补齐时间标签、单项读数和峰值提示，可点按保留高亮 | 日、周、月三组分别合计 21、28、36 kWh。选中第三根柱后移出，仍保留高亮 |
| `radar-profile` · Chart Crosshair | 用虚线和短刻度保留上一组。实线顶点与读数条一起移动，详情页标出百分点差值 | 从甲到乙，采光从 80% 到 40%。再切丙到 96%，虚线保留乙的轮廓，差值为 +56 |
| `storage-quota` · Storage | 选中图片或文稿后按 5GB 增减用量，三段宽度按容量连续变化 | 初始剩余 30GB。图片从 45GB 加到 75GB 后总量用满，增加按钮禁用。文稿减少 5GB 后可用 5GB，复位恢复原始分配 |
| `radar-sweep` · Rain radar | 增加方位刻度、角度读数和衰减回波。保留暂停与继续，减少动态效果时改为单步 | 暂停后角度不变，再点继续。减少动态效果时读数保持静止，每次点按推进 45° |

## 检查范围

![390px 英文浅色卡片，按上面两张表格的顺序排列](assets/telemetry-cards.webp)

桌面 Edge 核对中英文、浅深主题、效果库卡片及详情页。在 320、390、561、821、1201、1440px 六种宽度检查控件边界，复查 561px 双列卡片上的英文周期标签。逐项检查两侧预设、参数上下限、复制、参数链接和重置。移动触控采用浏览器模拟，复制检查在页面内拦截写入。未覆盖手机真机、其他浏览器内核和外部项目接入。示例数据与设备状态保存在本地组件内，未连接真实设备或服务。

启动 Web 后，在 PowerShell 中将 `VERIFY_BASE` 设为本地预览地址，在仓库根目录运行以下命令可复查主要交互。

```powershell
node packages/web/scripts/verify-xiaxia-4.mjs time-adjuster date-range-picker event-timeline scene-presets period-bars radar-profile storage-quota radar-sweep
```

构图和操作反馈参照[清晨方白晓的 DawnUI](https://github.com/csuyincs-creator/dawnui/tree/8fd35e2f2f5aabe669dff3bb50e35258b23e8105)对应演示。配送地图和居室场景使用本地 SVG 绘制。改版时保留原有参数键、评级分数和实测状态，更新双语评语与离线截图。
