# Aexplorer

这个目录是个人站的 Astro 源码。公开站点使用 GitHub Pages，构建目录是 `dist/`。原有的 Hexo 工程、发布仓库和旧 Git 配置均不在这个工程里。

## 本地运行

推荐 Node 24.24.0 和 pnpm 11.9.0。Mac 上可直接在这里执行以下命令，启动脚本优先复用本机项目旁的独立工具链，也支持系统安装的 Corepack 或 pnpm。

```sh
./site install
./site dev
```

`./site dev` 默认只绑定 127.0.0.1。具体地址以启动输出为准。使用系统工具链时也可以直接运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## 修改与验收

| 目标 | 位置或命令 |
| --- | --- |
| 站名、全局设置、订阅与外链 | `src/config.ts` |
| 首页内容和图谱入口 | `src/pages/[...lang]/index.astro` |
| 开场排版、六个入口和滚动 | `src/components/PathwayIntro.astro`、`FieldMap.astro`、`HomeMotion.astro` |
| 开场线条和指针交互 | `src/utils/focus-curve.ts`、`focus-orbit.ts` |
| 按文章共同标签生成的主题图 | `src/components/KnowledgeField.astro` |
| 文章模板、目录和专注阅读 | `src/pages/[...lang]/posts/[slug].astro` 和 `src/components/Widgets/` |
| 页面、阅读、列表和转场样式 | `src/styles/site.css`、`reading.css`、`list.css`、`transition.css` |
| 文章与关于 | `src/content/posts/` 和 `src/content/about/` |
| 页头与分享图 | `src/layouts/Head.astro` 和 `src/pages/og/[...image].ts` |
| 全量检查，含 lint、类型、构建和静态产物验收 | `./site test` |
| 本地检查发布版 | `./site preview` |
| 复查现有产物及内容渲染 | `./site run verify` |
| 仅检查文件和链接，无需安装项目依赖 | `node scripts/verify-dist.mjs dist` |

编辑原文件，构建会重写 dist。首页图谱的文章入口通过 abbrlink 或文章 ID 关联，改名或换文章时一并核对。发布前在桌面和触屏宽度下验证首屏进入、图谱缩放、直接打开 /#index、返回原阅读位置、目录长跳、主题切换和减少动态效果。

`public/` 会复制到公开站点。生成分享图的原始字体放在 `assets/og/`，首屏图片原件放在 `src/assets/field/`，由构建工具输出适合网页的小图。不要把笔记库、访问凭据、源码包或构建缓存放到 public。保留 public/.nojekyll。

保留原文处理流程，使用 Astro 的 unified 处理器运行已有的 remark 和 rehype 插件。依赖覆盖记录在 pnpm-workspace.yaml，更新时同时复查 pnpm audit、公式、图表、站内链接和分享图，避免仅按告警数量替换依赖。生产环境不需要 Node 服务器。

## 首屏和阅读维护

- 开场保留原有文字、跳过入口和滚动顺序。构建时用同一条曲线输出静态 SVG，Canvas 可用时再接手绘制。移动指针或轻点空白处会让曲线变形，停下后绘制也会停止。下滑时六个点落到图谱中对应的照片位置。
- 系统启用“减少动态效果”时，首页使用正常文档滚动。关闭脚本仍可直接阅读文章列表。纯静态访问时，带 `#index` 的地址是文章索引。
- 主题图里的数字是含该标签的文章篇数。两个标签共同出现在一篇文章中才会连线，重复连线最多画六根。调整入口数量时，同时检查两种图谱的坐标和窄屏布局。
- 文章目录按原有锚点匹配标题。正文保留 KaTeX 的 MathML，目录只呈现一份可视公式并提供可读名称。跨行公式推荐将两端的 `$$` 各自写成一行。解析器只修复可以识别的紧贴式结束符，构建不会写回 Markdown。
- 宽公式、表格和代码可独立横向滚动。键盘聚焦后，左右方向键在当前内容中移动。大字号下文章会按实际空间收起侧栏。
- 简短的直线 Mermaid 流程图在构建时输出 SVG。含分支、子图、时序等语法时，页面会按需加载 Mermaid。图片预览支持键盘打开和退出。外链图片不可用时会保留原图链接。
- `scripts/verify-content.mjs` 同时检查构建出的公式目录与 Markdown 测试样例。若正文或插件调整后结果异常，先运行 `./site test` 完整重建。构建启用了 `--force`，以免继续使用旧的标题元数据。

## 字体

`public/fonts/EarlySummer-VF-Split/Aexplorer-UI.woff2` 是从项目自带的 Early Summer Serif VF 字体分片整理的界面字体，覆盖原来的界面字和站点页眉、导航所用的汉字。可变字重与字形沿用原字体，页面其余文字可继续使用完整分片。原字体版权为 © 2023–2024 Early Summer Fonts，随项目保留 [SIL Open Font License 1.1](public/fonts/EarlySummer-VF-Split/EarlySummerSerif%20License.txt)。常规构建使用已生成的字体文件。

## 可选笔记操作

`pnpm new-post 标题` 新建文章。格式化脚本会改写文章文件，按需手动执行。普通的安装、开发、检查和构建不会导入或重写笔记。

需要重新导入时，将环境变量 `OBSIDIAN_VAULT` 指向原始库，再手动运行 `pnpm import-obsidian`。脚本要求能读到配置的全部学科目录，先在 output 中准备完整结果，再替换 `src/content/posts/obsidian`。旧结果保存在本机 output 子目录。若源文件被重命名或调整顺序，导入后的编号可能变化，发布前应复查链接。

## 发布边界

日常预览和验收均不含部署步骤。对外发布时只需要经复核的 `dist/` 内容，其中包括隐藏的 .nojekyll。当前目录没有绑定旧工程的远端。

站点基于 [Astro](https://astro.build/) 与 [Retypeset](https://github.com/radishzzz/astro-theme-retypeset)。保留主题原始 MIT 许可。站点文章、字体、图片与其他第三方资源按各自来源管理。
