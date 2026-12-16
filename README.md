# 尹瀚玙 · 学术主页

在项目根目录运行 `python -m http.server 8000`，用浏览器打开 [英文首页](http://localhost:8000/index.html) 或 [中文首页](http://localhost:8000/zh/index.html)。也可以直接打开 `index.html`。使用本地服务器时，复制、记忆偏好和浏览器历史功能最完整。

目前 14 项成果、3 个方向共生成 44 个页面。首次访问根首页默认英文，中文页面在 `zh/` 下。右上角切换语言、浅色、深色或跟随系统，偏好保存在浏览器本地。论文的正式题名、作者、期刊、原图及署名保留原文。论文库可按方向、第一作者、年份、类型及关键词组合检索，切换图文或简目视图。使用 HTTP 预览时，复制筛选后的地址即可分享该视图。

请在 `content/` 中修改资料，重新生成两种语言的页面。直接编辑生成的 HTML 会在下次构建时被覆盖。

## 平时更新哪里

| 需要更新的内容 | 文件或字段 |
| --- | --- |
| 个人简介、院校、教育经历、学术账号 | `content/profile.json` |
| 教育经历的校徽 | 将校徽放入 `assets/schools/`，用英文校名作为 `schoolLogos` 的键，填写文件路径与来源。首页和简历共用同一份记录。 |
| 研究方向 | `content/topics.json` |
| 一篇成果的全部信息 | `content/papers/对应标识.json` |
| 论文顺序 | 主页、论文库和简历按年份倒序显示全部成果。同年可用 `rank` 控制先后，数字越小越靠前。 |
| 论文封面预览 | 在 `content/previews.json` 中写双语图注，在 `assets/previews.js` 添加对应演示 |
| 双语简历 PDF | 本机安装 Chrome 或 Edge 后运行 `python scripts/export_cv.py`，生成可下载的两份简历及版本记录 |
| 论文图片、视频、GIF | 媒体放到 `assets/` 下，在论文的 `media` 列表中引用 |
| 论文、代码、数据集、模型链接 | 论文 DOI 及 `resources` 列表 |
| 首页右侧个人肖像 | 将照片保存为 `assets/portrait.jpg`，或在 `content/profile.json` 中修改 `portrait` 路径，然后重新生成。有照片时自动替换武汉线描。 |
| 论文封面 | 将图放入 `assets/covers/`，在论文的 `cover` 中记录来源及双语说明 |
| 研究方向配图与署名 | 照片放在 `assets/topics/`；每个方向的 `photo` 保存路径、替代文字、作者、原图网址和许可。 |

## 新增论文

复制与新成果相近的一份 JSON。修改文件名和唯一的 `id`，填入正式题目、完整作者顺序、年份、来源、DOI、类型、状态、研究区域、方法、英文与中文简述、研究发现。在 `topics` 数组中填一个或多个方向标识。沿用同一标识即可在更新发表版本后保留原论文网址。普通论文可以使用空的 `media` 数组。

论文详情开头的 `question` 和 `lead` 是一个具体问题和简短回答。“研究概览”分三层。`summary` 写明研究目标、样本与方法，`finding` 写主要发现和必要的数据，`context` 说明结果的解释范围或限制。`shortTitle` 用于中文首页短标题，`teaser` 用于论文库摘要。`related` 填另一项论文的 id。为上述文案及 `area` 和 `exploreLabel` 添加后缀为 `Zh` 的中文字段。新增方法或成果类型的译名可在 `scripts/build.py` 的 `methods` 和 `types` 中登记。

普通论文可参考 `content/papers/infarction.json`。除 BMAT 外，现有论文的 `cover` 均为实景或遥感图像。场景照片的署名字段可参考 `street-vision.json`。填写 `kind` 为 `scene`，同时保留 `source`、`author`、`license` 与 `licenseUrl`。仅 BMAT 使用论文封面图，`kind` 为 `figure`，另有 `figure` 图号和 `source` 来源网址。所有封面都填写 `src`、`alt` 和 `altZh`。封面署名保留在论文详情页，原始论文图表仍在详情页的可展开栏目中。

详情页支持点击放大的图片及 GIF，也支持浏览器原生视频播放器。以下是媒体字段写法，路径与描述请换成实际素材。

```json
[
  {
    "type": "image",
    "src": "assets/figures/example.webp",
    "alt": "Map of the study area",
    "altZh": "研究区域地图",
    "caption": "Figure 1. Study area.",
    "captionZh": "图 1　研究区域。",
    "credit": "作者、期刊和年份"
  },
  {
    "type": "video",
    "src": "assets/media/example.mp4",
    "poster": "assets/media/example.webp",
    "alt": "Changes in the study area",
    "altZh": "研究区域的变化",
    "caption": "Observations over time.",
    "captionZh": "不同时期的观测结果。",
    "credit": "视频来源"
  }
]
```

## 公开数据与软件

只有设有 `publicResource` 的记录会进入资源页，目前仅有 BMAT。参考 `content/papers/bmat.json` 设置 `kind`、`description`、`format` 及其中文字段。下载、代码和模型入口来自 `resources`。可用 `anchor` 指向论文内的交互区段，用 `browse`、`article` 及相应中文字段设置链接标题。普通论文可保留 `resources`，无需增加资源页卡片。

如需链接出版社的原图或章节摘要，在论文 JSON 的 `originals` 中填写 `href`、`title`、`note`、`titleZh`、`noteZh`。本地图片按 `media` 列表顺序排列。适应窗口时用左右方向键切换图片，放大后可在图内滚动。

## 首页与论文交互

首页依次展示简介、三个研究方向、论文、教育经历和联系入口。点方向可以进入专题页，也可以留在首页按方向筛选论文。列表展示完整书目信息，网格突出图片和短标题。切换语言时保留布局和筛选。简介开头的 `introLine` 和 `introLineZh` 应与对应的完整简介首句一致，首页会把首句单独排成带校徽的身份信息。

首页、论文库和各方向的专题页共用封面预览。静止时显示封面照片或 BMAT 论文图。鼠标在图上停留约 0.22 秒开始播放，移开或滚动后恢复封面。也可点按封面或用键盘播放、暂停和重播，按 Esc 退出。开启减少动态效果时只响应点按或键盘操作。点标题打开研究详情，点探索链接直达 `#explore`。

新增成果可以只提供封面，默认点击后打开详情页。要添加预览，在 `content/previews.json` 登记论文标识及英中图注，在 `assets/previews.js` 的 `draw` 内添加同名绘制函数。图片按实际需要加入 `sources`。预览使用本地资源，图表和地图数据由 `scripts/previews.py` 从详情页相同的数据文件生成。街道视觉、城市感知预览为方法示意。

简历页面在每次构建时更新。修改简历信息后，运行 `python scripts/export_cv.py`，再一起提交 `assets/cv/`、`content/cv-version.json` 和重新生成的页面。脚本会把论文链接指向已发布的网站，迁移域名时请更新脚本中的 `PUBLIC`。若暂时没有生成新版 PDF，网站自动隐藏旧下载入口，仍可用打印按钮保存当前简历。

添加普通论文时，复制现有 JSON 后移除不适用的 `story`、`blocks`、`exploreLabel`、`exploreLabelZh`、`originals`、`publicResource` 和 `related`。想给新论文加交互时，`story` 指定主交互，`blocks` 指定辅助图表。以下示例取自三维环境变化研究。

```json
{
  "story": {"kind": "land", "data": "land-examples.json"},
  "exploreLabel": "Rotate the 3D model",
  "exploreLabelZh": "探索三维模型"
}
```

| 主交互 | 本地数据文件 | 范围与口径 |
| --- | --- | --- |
| `aed` | `content/aed-siting.json` | [武汉 AED 研究](https://onlinelibrary.wiley.com/doi/full/10.1111/tgis.13223) 表 1 的六个情景。覆盖率与候选点覆盖率分列。4、15 分钟对应可达性阈值。图 4 为 LSCP，图 5 为 MCLP。复现发表结果，不计算新点位。 |
| `greenways` | `content/activity-green.json` | [校园绿道研究](https://besjournals.onlinelibrary.wiley.com/doi/full/10.1002/pan3.70142) 表 3 至表 6。绿视率曲线用表 6 的一次项和二次项系数，以 0.19 为参照，显示模型项的变化。仅对二次项显著的活动标注拟合峰值。 |
| `resilience` | `content/flood-shap.json`、`content/recovery.json` | 按图 14、15 的列选择因子、按行选择韧性指标，对照北京和天津的 32 幅原文子图。未反推栅格数值。第二部分展示 [洪水韧性研究](https://doi.org/10.1016/j.ijdrr.2025.105608) 图 11。四项指标、三级灾情、六个流动变量、全域和城区两种夜光范围，共 144 个 R²。文件以百分之一为单位存储，页面除以 100 后展示。数值表示拟合程度。 |
| `vision` | `content/vision-stages.json` | 结合论文图 1，用同一幅上海街景演示五代分析方法。插图上的标注用于讲解方法，未运行模型。照片来自 [Tim Adams](https://commons.wikimedia.org/wiki/File:Bicycle_and_scooter_commuters_in_Shanghai_China.jpg)，按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 裁切、叠加示意标注。 |
| `buildings` | `content/districts.json`、`content/facade-pairs.json` | [BMAT 数据集](https://doi.org/10.6084/m9.figshare.31569370) 的 12 座城市各有两个片区。七组街景对照来自[预印本图 13b](https://doi.org/10.5194/essd-2026-345)，与交互中所选建筑没有逐栋匹配。 |
| `networks` | `content/network-routes.json` | [城市网络研究](https://doi.org/10.1016/j.jclepro.2023.137378) 图 6。四个起点、两种策略、三个阶段。城市边界和标注点来自 DataV，模拟连线按原文图 6 录入，仅表示组团进程。计算每组纳入的城市及其交集，动画只播放发表的阶段。没有重新拟合模型。 |
| `land` | `content/land-examples.json` | [三维环境变化研究](https://doi.org/10.1016/j.scs.2024.105447) 图 3、8、10。`signs` 依次表示碳排放、地表温度、PM₂.₅ 的变化方向，取值为 1 或 -1。图 10 每一行对应一个角点，`images` 依次列出变化前后两张原图文件名，保存在 `assets/stories/`。未对单张影像推断拍摄日期。 |
| `flood` | `content/flood-places.json`、`content/flood-stages.json` | [洪灾研究](https://doi.org/10.1016/j.apgeog.2025.103803) 图 5 的河北 11 市，按原图颜色分档录入并叠加 DataV 市界，未将京津各区汇总为全市。图 6 为京津冀范围的相关系数。图 11—13 逐项录入三地城中村夜光损失比例及恢复天数。夜光指标按整场事件展示。 |

### 地图来源

长三角 27 城及河北 11 市行政区划来自 [DataV 地图选择器](https://datav.aliyun.com/portal/school/atlas/area_selector)。市界与城市参考点采用同一套兰伯特等角圆锥投影，并统一缩放。两个 JSON 文件的 `geometrySource` 记录了原始边界网址、投影参数和 100 千米的图内长度。投影路径保留各个面及内环。城市中心点用于定位，连线用于说明模拟次序。全球地图采用等距圆柱投影，东亚放大图的标准纬线为北纬 35 度。

### BMAT 片区筛选与核验

全球地图的 73 城覆盖率取自正式版论文表 2。下方逐栋记录浏览器取自 12 份原始 GeoPackage，分别为上海、武汉、北京、深圳、新加坡、东京、伦敦、巴黎、纽约、旧金山、多伦多、悉尼。可从上方城市比较直接跳到对应的建筑样本。浏览器的“复制建筑链接”会包含城市、片区、过滤条件、建筑编号、观测年份和地图视角。

- 每城选择 2 个中心相隔至少 750 米的片区。用两套相互错开半个格子的约 300 × 210 米网格寻找多期记录相对密集的位置，综合考虑有效轮廓占比、单次变化数量和材料种类。为便于显示，筛选后保留中心接近窗口的简化建筑外轮廓。这是定向选取的演示样本，不能据此计算全市材料比例或翻新率。
- `materials` 字段按年份排序，排除含 `other` 或年份重复的记录。持续一致组要求至少三个不同年份的标签都相同。仅变化一次组要求前后各有至少两个不同年份，整个序列只有一次标签切换。任何回跳、多次切换或证据不足的序列都不展示标签。仅凭标签不能断定实际施工年份与更新事实。
- 共保留 2,728 个轮廓，其中 1,636 栋持续一致，89 栋仅变化一次，另有 1,003 个轮廓仅供定位。最近观测模式按每栋最后一次记录着色。逐年模式不插值，灰色包括筛选范围外的轮廓与当年缺测的建筑。
- 每个片区的 `crs` 为当地投影 EPSG 代码，`center` 记录米制原点，`lngLat` 为该点的经纬度。相对坐标 Y 轴向下。高度只用于辅助辨识。轮廓由 BMAT 通过 [Overture Maps](https://overturemaps.org/attribution/) 整合，包含 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)、[Zenodo](https://doi.org/10.5281/zenodo.8174931) 与 Microsoft ML Buildings 等数据源。
- `python -B scripts/check_districts.py` 可离线检查时间序列。附加本机 BMAT 根目录路径参数时，会以只读方式查找各城市 `*_material.gpkg`，按原始 `id` 核对建筑编号和全部已展示年份及标签。原始文件无需放进网站。公开发布前需核对第三方影像、期刊图版和底图的再分发许可。

BMAT 首页配图与单体对照来自预印本图 6。原文图表、视频存放在 `assets/figures/` 和 `assets/media/`，案例与封面位于 `assets/stories/` 和 `assets/covers/`。

现有交互模板由 `scripts/build.py` 的 `widget` 与 `scripts/stories.py` 组织。`assets/special.js` 控制 BMAT 单体对照、洪水韧性和街道视觉。`assets/translate.js` 处理其他图表的中文标签，`assets/settings.js` 管理主题及语言切换时的状态恢复，`assets/design.css` 控制明暗样式和响应式布局。 `assets/research.css` 管理新版首页、研究概览和多城建筑浏览器，`assets/stories.js` 负责片区、时间轴及楼栋切换。

## 新增研究方向

在 `content/topics.json` 增加一条记录，填写固定标识 `id`、名称 `name` 与 `zh`、短介绍 `short` 与 `shortZh`、完整介绍 `description` 与 `descriptionZh`。有配图时再填写 `photo`。把新标识加到相关论文的 `topics` 中。生成时，首页入口、方向页和论文筛选项会一起更新。

## 重新生成与上线

修改内容后，在项目根目录使用 Python 3.9 或以上版本运行以下命令。只用标准库。

```sh
python -B scripts/build.py
python -B scripts/check.py
python -B scripts/check_districts.py
```

第二步检查双语页面、翻译字段、站内链接、锚点、引用文件、城市标注点是否在市界内以及图 6 的逐阶段城市数量。第三步检查 BMAT 的入选条件。三步均已加入 GitHub Actions。

将整个目录的内容提交到自己的 GitHub 仓库。在 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**，并通过 Actions 运行 **Deploy academic site**。之后向 `main` 或 `master` 推送内容修改会重新生成并发布。若需要先看本地效果，在项目根目录运行 `python -m http.server 8000`，用浏览器打开 `http://localhost:8000`。

## 内容来源

- 照片及英文简介由尹瀚玙本人提供。中文简介据英文翻译。教育经历参考[个人学术资料](https://www.researchgate.net/profile/Hanyu-Yin-2)和论文署名。
- 校徽来源包括[北京大学](https://www.pku.edu.cn/pku_logo_red.png)、[武汉大学学位论文模板](https://github.com/whutug/whu-thesis/blob/main/logo/whu-logo.png)、[中国地质大学（武汉）](https://www.cug.edu.cn/favicon.ico)。展示样式参照各校官网的标识规范，网址见 `content/profile.json`。
- 研究方向照片来自 Pexels 与 Wikimedia Commons。[上海陆家嘴照片](https://commons.wikimedia.org/wiki/File:Shanghai,_China_skyline.jpg)由 Quintin Soloviev 摄影，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用，网页按版面裁切。每张照片的来源与许可保存在 `content/topics.json`。
- 长三角城市对照来自论文图 3，包含总分和各目标分档。目标图标来自[联合国官方传播素材](https://www.un.org/sustainabledevelopment/news/communications-material/)，使用英文与中文各 17 枚，图标本身不代表联合国认可研究评分。洪灾阶段对照采用图 6 的相关系数与 p 值。原始出处和数值随 `content` 中各数据文件保存。
- BMAT 的九类手工标注数量来自正式论文第 3.2.2 节，立面样例按预印本图 3 的行序呈现。地图轮廓来自 [Natural Earth](https://www.naturalearthdata.com/)，参考点取自 [GeoNames](https://www.geonames.org/) 的 [cities.json](https://github.com/lutangar/cities.json) 数据，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 取样并保留三位小数。地图点位仅用于定位城市，覆盖率依据研究区建筑轮廓计算。
- 京津冀洪灾论文的功能区比较数据来自原文表 2（`content/flood-comparison.json`）。绿地与心血管健康论文的调整优势比及置信区间来自原文表 2（`content/green-heart-results.json`）。
- 论文简介是根据原论文撰写的简述。图版保留原图/表编号，署名记录在对应论文文件中。京津冀洪灾演示由原论文图 5 的阶段地图制作。
- BMAT 城市浏览器数据直接来自[正式版论文表 2](https://essd.copernicus.org/articles/18/8191/2026/essd-18-8191-2026-t02.xlsx)。这里的覆盖率是具有立面材料记录的建筑轮廓数占研究范围内全部建筑轮廓数的比例。
- 界面采用 DM Sans 和本机中文字体。字体许可随文件保存在 `assets/fonts/`。

### 首页插画

内置 ImageGen 生成了武汉江岸示意线描 `assets/wuhan-ink.png`，用于首页装饰。生成提示词如下。

> Create an original airy architectural pen-and-ink illustration for a geographer's academic page, extra wide panoramic 3:1 aspect at highest practical resolution. A single beautiful fine drawing of Wuhan across the Yangtze River, on an absolutely pure white paper background with an open sky. A long delicately latticed steel truss Yangtze River bridge over a few solid piers runs from the left across the broad silvery river to a distant wooded hill on the right with a small but recognizable traditional five-storey Yellow Crane Tower and sweeping eaves. Behind the riverbank, a dense, contemporary urban skyline of varied high-rises, the tallest group near the center and right. Gentle reflections, an elegant tiny river boat, a few loose handwritten water strokes. One ink color only, mid slate ultramarine blue #426495, engraved hatching, exceptionally fine but readable, hand inked urban travel sketch in an architect's notebook, graceful, sophisticated, crisp. The horizon and composition are very low and wide; skyline and bridge in the horizontal middle band, with the drawing tapering away gracefully at left, right and bottom into pure white negative space, clean edges. No words, letters, characters, diagrams, labels, borders, people, graphics, washes, no solid blue sky or gray tint. No web layout, only artwork.

