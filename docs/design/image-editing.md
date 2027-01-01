# 第三批动效改版 · 影像与调色

[设计与验收标准](motion-quality.md) · [上一批改版](tactile-controls.md) · [离线截图版](../effects/effect-product-review.html) · [本批复评与画面对照](../effects/effect-product-review.html#image-editing)

在效果库搜索「影像与调色」或 `Image-editing tools`，可以在一页操作本批八张卡片。下图从左到右依次为改前、新默认画面、操作细节和操作结果。前两列保留相同的视口和截图范围。后两列选取不同的操作状态，灯箱按比例缩小以便并排查看。

## 取色与取景

![放大镜、构图参考板、灯箱和对比滑块的改版对照](assets/imaging-1.webp)

| 动效与参照 | 设计变化 | 本次验收 |
| --- | --- | --- |
| `image-magnifier` · Loupe Preview | 由平滑渐变改为带有细纹的图案。镜片和色号使用同一份像素，镜框靠边时仍在画面内 | 抽查中心、内部和边界位置，色号与画布像素一致。左上角为 `#FFB440`，右上角为 `#5040FF`，底边为 `#000000`。Escape 恢复取色位置 |
| `composition-grid` · Crop | 保持灯塔插画不动，画幅收窄时遮暗框外。三分线和黄金分割线以取景框为准 | 切到 1:1 后宽高相同。横拖后按 Escape 回到中间，End 可将方框移到最右端 |
| `gallery-lightbox` · Zoom | 从叠放照片打开独立灯箱。点图放大，用方向键或按钮切图 | 1440px 视口中灯箱宽 830px，390px 视口中约 343px。由第 1 张向前切到第 3 张会清除放大，向后切回第 1 张。Escape 关闭并把焦点还给缩略图 |
| `image-comparison` · Before / After | 山脊和帆船提供对位细节。临近分界线的标签淡出，手柄和读数留在图内 | 拖到约 79% 再取消，恢复到 50%。End 显示整幅彩色原图，边缘手柄仍可操作 |

## 配色与转场

![色相环、RGB 混合器、像素消散和共享元素的改版对照](assets/imaging-2.webp)

| 动效与参照 | 设计变化 | 本次验收 |
| --- | --- | --- |
| `hue-wheel` · Colour Wheel | 增加刻度、可复制的色号和两个相差 30° 的邻色按钮 | 正右方读数约 90°。从 359° 向前一步回到 0°，反向一步回到 359°。邻色选择和复制结果一致 |
| `rgb-mixer` · Eyedropper | 保留通道滑杆，中央显示当前色，两侧同时比较混入黑色和白色的结果 | 默认色 `#6496C8`，红色通道向右一步变为 `#6996C8`。三个通道均可到达两端，复制的色号与显示一致 |
| `pixel-dissolve` · Blur-up Image | 用完整的夜湖承接沙丘的退场。96 块前景分批散开，反向归位后显示无接缝的整图 | 消散中再次点击可复原。再次完整播放后检查碎片层已隐藏，背景不残留半透明色块 |
| `shared-element-transition` · Pocket Print | 列表中选中的图像节点沿原位展开为封面。紧凑卡片显示两行，详情显示三行 | 选择第二行，检查展开前后是同一节点。按 Escape 后焦点和缩略图均返回原行。中间帧取自展开约 62ms 时 |

## 卡片与检查范围

![英文浅色卡片，按两张表的顺序排列](assets/imaging-cards.webp)

在桌面 Edge 检查中文深色详情页、英文浅色窄屏详情页和触控模拟卡片，逐项切换预设、参数两端值和重置。效果库在 320、390、561、821、1201、1440px 宽度下检查控件边界。原有卡片悬停上移 5px 会改变取色角度和归位坐标，需要精确对位的预览现保留阴影并固定位置。复测色相环和共享元素均通过。

相关脚本为 [选择控件](../../packages/web/scripts/verify-xiaxia.mjs)、[构图与灯箱](../../packages/web/scripts/verify-xiaxia-4.mjs)、[转场](../../packages/web/scripts/verify-expansion.mjs)和[色值单测](../../packages/web/tests/selection-effects.test.ts)。复制测试在浏览器内拦截写入并核对内容。未测手机真机、其他浏览器内核、系统剪贴板权限和外部项目接入。改版时保留了原有评级分数和站内实测状态。

参考[清晨方白晓的 DawnUI](https://github.com/csuyincs-creator/dawnui/tree/8fd35e2f2f5aabe669dff3bb50e35258b23e8105)对应演示的构图、颜色反馈和照片转场。放大镜、色环、混色器和图片对比保留原有交互来源注释。[四幅矢量风景](../../packages/web/components/effects/studio-art.ts)和[取色纹理](../../packages/web/components/effects/ImageMagnifier.tsx)在仓库内绘制，无需远程图像或脚本。
