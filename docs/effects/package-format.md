# FeelCurve 动效包 V2

[后台操作与部署](../admin/catalog.md) · [官方快照与缓存边界](official-snapshot.md) · [动效设计与验收](../design/motion-quality.md) · [许可与外部作品](importing-an-effect.md)

## 哪些内容放在哪里

- Git 维护站点、后台、打包工具、运行环境和已注册的内置组件。原有 201 个内置动效依赖旧的注册表、组件和提示词函数，不能直接删除。
- 新动效单独建在仓库外。源文件、依赖锁文件、素材与历史包由作者备份。把 ZIP 交给后台后，网站不需要连接本地电脑。维护已发布的动效时，使用原 slug 和兼容的参数键，更新包版本后再上传。
- API 将上传的 ZIP 和编译产物保存到 `CATALOG_DIR`。SQLite 保存动效、草稿、发布版本、评级、排序和包的引用。跨机迁移或回滚必须同时保存这两处数据。Git 和本地 ZIP 无法单独恢复线上编辑、排序与评级。
- **访客可以下载已发布的 ZIP**。发布前检查所有文件的分发许可，移除密钥、个人数据和无关素材。不要把整个开发项目压缩上传。

## 本地工作流程

使用与项目一致的 Node.js 22。在仓库根目录执行，工具读取项目已安装的 Web 开发依赖。无需启动网站、登录或上传。也可以从后台下载两种示例。

```powershell
npm run effect -- --help
npm run effect -- doctor
npm run effect -- init ..\feelcurve-effects\my-orbit --runtime dom
npm run effect -- check ..\feelcurve-effects\my-orbit
npm run effect -- preview ..\feelcurve-effects\my-orbit --force
npm run effect -- pack ..\feelcurve-effects\my-orbit
```

1. `init` 创建全新目录，默认 `--runtime react`。目录名默认作为 slug，也可指定 `--slug`。模板是可用的开关示例。替换交互时一起修改 `content.json` 中的文案、参数、技术栈文件名、验收清单、预设、场景、相关推荐和提示词。
2. `check` 读取目录或 ZIP，在内存编译并检查配置。关联目标是否在线和旧参数是否兼容由后台在发布时验证。缺少内容时输出 `complete in admin`。工具不会运行你写的动效代码。
3. `preview` 在 `out` 生成独立 HTML，双击可离线试玩，支持中英文、主题、卡片、详情、重播、调参和重置。改完重新生成即可。`pack` 在同目录生成 `<slug>-<version>.zip`。默认拒绝覆盖，`--out` 可指定输出路径，`--force` 允许替换已有输出。建议每次发布递增版本。
4. 后台「动效管理 → 上传动效」选择 ZIP。已有条目走「编辑 → 源码 → 替换源码包」。默认保留后台内容，勾选「一并导入」才会替换参数、模板和文案。新版本会重置实测状态。试玩、核对内容后保存草稿，再发布。评级和排序独立保存。
5. 需要继续在本地维护时，用「导出当前编辑包」保留后台改过的参数、提示词和场景。包内不包含服务器包 ID、历史、评分和用户数据。「下载源码包」保留原始上传版本。覆盖本地源码前建议比较差异。

自动化场景用 `npm run --silent effect -- check <路径> --json`。成功返回 `{"ok":true,"slug":"my-orbit",...}`，失败返回 `{"ok":false,"error":"..."}` 并以非零状态退出。

## 包结构

```text
my-orbit/
  manifest.json
  content.json
  LICENSE
  feelcurve.d.ts
  src/
    main.ts
    draw.ts
  assets/
    palette.json
    color.frag
  vendor/
    helper.mjs
```

ZIP 根目录的 `manifest.json` 例如

```json
{
  "formatVersion": 2,
  "version": "1.0.0",
  "slug": "my-orbit",
  "runtime": "dom",
  "runtimeVersion": "react19.3.1-motion14.6.0-1",
  "entry": "src/main.ts",
  "source": "src/main.ts",
  "content": "content.json",
  "imports": { "helper": "vendor/helper.mjs" }
}
```

- `formatVersion` 管理包格式，`version` 标记作者版本。数据库修订号独立管理，文件名和版本号不决定覆盖关系。
- `runtimeVersion` 标记发布时约定的用户运行时。新上传的 V2 包由站点写入当前版本，例如 `react19.3.1-motion14.6.0-1`；没有该字段的旧 V2 包和 V1 包继续使用 `legacy-1`。网站升级 React、Next.js 或 motion 后不会改写旧包的这个声明，站点可以并行提供多个运行时。手动打包不会要求作者填写该字段。
- `entry` 默认导出试玩组件或挂载函数，`source` 指向访客可复制的实现，省略时展示入口。`content` 可指定包内 JSON 路径、内联完整对象，或留空在后台补录。按示例填写，保持 `spec.slug` 一致。站点参数支持数值和布尔开关，至少两个参数，指南至少引用一个数值参数。保留两套侧边预设、五种使用场景、双语各七条验收项。
- `imports` 将代码中的模块名映射到包内模块。运行环境提供 `react`、`react-dom`、`react-dom/client`、`react/jsx-runtime`、`motion/react`。其他库可在本地预打包，见下文。
- 工具收集清单、入口、源码、许可、内容、根目录的 `styles.css` 与 `feelcurve.d.ts` 以及 `src/`、`assets/`、`vendor/` 中支持的文件。其他文件显式写入 `files` 字符串数组。不会自动打包 `node_modules`、`.env`、开发配置与 `out`。检查命令输出的文件清单。
- ZIP 最大 4MB，解压后最大 8MB，最多 256 个条目。路径仅使用英文、数字、连字符、下划线、点和正斜线。拒绝绝对路径、路径回退、重复文件名、隐藏文件及链接。不要使用项目路径别名。
- 支持 TS、TSX、JS、JSX、MJS、CSS 与 JSON。图像、SVG、字体、WebM、MP4、GLB、glTF、BIN 等通过相对路径导入为数据 URL，GLSL、WGSL、FRAG、VERT、OBJ、CSV、TXT 导入为文本。引用外部纹理的模型需改为单文件或自行映射。优先选单文件 GLB。
- V1 继续识别没有 `formatVersion` 的 `manifest.json`、`Demo.tsx`、`Component.tsx` 和 `LICENSE`。导出当前编辑包时升级为 V2。

运行时版本、静态文件地址和审核边界见[官方快照、渲染边界与缓存](official-snapshot.md)。用户包发布后的编译产物只写入内容寻址的公开静态文件；原有 V1、V2 包和上传流程继续可用。

## 运行接口

两种入口使用同一组状态。React 入口默认导出接收状态的组件。原生入口默认导出以下函数，可接入 Canvas、SVG、WebGL 或已编译的其他浏览器框架。

```ts
import type { Mount } from "../feelcurve";

const mount: Mount = (root, initial, { signal }) => {
  const canvas = document.createElement("canvas");
  root.append(canvas);
  function update(state: typeof initial) {
    canvas.width = Math.round(state.width * state.pixelRatio);
    canvas.height = Math.round(state.height * state.pixelRatio);
    // 用 state.params 和 state.stageTheme 绘制当前帧。
  }
  canvas.addEventListener("click", () => canvas.focus(), { signal });
  update(initial);
  return { update, dispose() { canvas.remove() } };
};
export default mount;
```

`params`、`locale`、`stageTheme`、`compact`、`hold`、`preview`、`replay` 描述调参和播放状态。`width`、`height` 是 iframe 的 CSS 像素尺寸，`pixelRatio` 用于高分屏。`visible` 组合页面和卡片可见性。`reducedMotion` 响应用户动态效果偏好。收到 `update` 应保留当前手势和动画状态。没有提供 `update` 的原生入口会在状态变化时重新挂载。

原生入口可返回清理函数，或返回含 `update`、`dispose` 的对象。监听器可使用 `signal` 随实例释放。自行清理计时器、动画帧、GPU 资源和框架实例。离屏停止绘制，减少动态效果时保留关键状态反馈。

## 第三方依赖

在动效目录单独安装并固定版本。例如在动效目录执行 `npm install --save-exact --ignore-scripts three@0.180.0`，把清单中的 `imports` 设置为 `{"three":"npm:three"}`。代码照常使用 `import { Vector3 } from "three"`。本地工具将已安装库打为浏览器 ESM，写入 ZIP 的 `vendor/`，自动转换包内映射。保留依赖许可和署名。服务器和访客无需安装此依赖，网站仓库也无需新增该库。

仅支持可在浏览器运行的自包含代码。Vue 单文件组件、Svelte、特殊着色器管线等先在作者自己的工具中编译，再通过原生入口挂载。Node 原生模块、任意 CDN、主站 Cookie、外部请求和依赖宿主 DOM 的操作均不在支持范围。浏览器沙箱隔离权限，不能限制全部 CPU 和内存消耗。
