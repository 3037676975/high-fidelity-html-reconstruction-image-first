# High Fidelity HTML Reconstruction · Image First

把截图或设计稿还原成有结构的 HTML 页面。优先用透明素材保留卡片、图表、头像等复杂细节，用 HTML/CSS 控制分栏、位置、间距和可编辑文字。

项目包含一份 [Skill 工作流](SKILL.md)、两个 Python 工具和两个可运行的案例。生成绿底素材需要支持参考图的图像模型。两个脚本分别负责抠图和验收，页面布局由使用 Skill 的智能体或开发者完成。

## 快速开始

在仓库根目录运行以下命令。建议使用 Python 3.10 或更高版本。

```sh
python -m pip install -r requirements.txt
```

### 1. 清点元素并生成绿底素材

以原始截图 `reference.png` 为参考，按区域列出元素清单。对需要保真细节的素材，使用图像模型生成纯绿背景的 `green_source.png`。各素材之间和画布边缘留足空隙，阴影也要完整留在画布内。原始截图只用于参考和验收。

[清单示例](examples/coverage_inventory.json)演示如何记录元素 ID 和原图位置。完整卡片内的图表或徽章可以单独验收，计算待提取数量时只计一次完整卡片。

### 2. 导出透明 PNG

```sh
python scripts/extract_green_source_assets.py --source green_source.png
```

脚本输出 `assets/asset_001.png` 等透明图片、`asset_preview.png` 和 `asset_manifest.json`。清单记录每张素材来自哪张图、原始边界、像素数和输出尺寸。先对照预览检查漏图、粘连、绿边与阴影，再按清单拼装页面。

**多张绿底图可一次处理。** 例如两张图共应导出 12 个素材时运行

```sh
python scripts/extract_green_source_assets.py --source green_source.png --source green_source_02.png --expected-count 12
```

| 参数 | 用法 |
| --- | --- |
| `--keep-existing` | 追加到已有清单，从目录中最大编号之后开始。沿用原输出目录和清单路径。 |
| `--expected-count N` | 检查本次新增数量。与预期不符时保留上次结果。 |
| `--edge-mode strong` | 浅色卡片或柔和阴影有绿边时尝试增强清理。 |
| `--min-component N` | 忽略小于 N 像素的连通区域，默认 220。小图标漏检时调低。 |
| `--out-dir`、`--manifest`、`--preview` | 分别指定图片目录、清单和预览图路径。 |

默认按参数顺序处理各张图，每张图内按上边界、左边界排序。重复运行时，脚本在输入、数量和预览检查通过后替换本批输出，并清理上一份清单中多余的编号文件。建议每个项目使用独立目录。彼此接触的素材可能合并，互不相连的图形可能分开，数量正确仍需目视检查。

### 3. 拼装 HTML 并验收

用语义化 HTML 与 CSS 放置素材，给图片补充合适的替代文本。需要操作的按钮和链接应保留真实控件。完成后选择一种方式验收。

**已有浏览器截图**时，只需 Pillow。

```sh
python scripts/verify_render.py --reference reference.png --render verification_render.png --out-dir review
```

**需要自动截图**时，额外安装 Playwright 和 Chromium。仅对可信的本地静态页面运行，图片、字体和样式应放在本地。

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/verify_render.py --reference reference.png --html index.html --out-dir review
```

默认按 1 倍像素比截取一个视口。比如参考图为 780 × 1688，目标视口为 390 × 844 CSS 像素，可加 `--dpr 2`。长页面滚动截图、在线资源或需要交互才能到达的状态，请先在对应环境截图，再用 `--render`。

打开 `review/comparison.html`，拖动分隔线查看参考图和还原图，或切换到并排视图、差异标记及原始尺寸。分享时保留整个 `review/` 目录。

| 产物 | 内容 |
| --- | --- |
| `verification_render.png` | 自动截图模式保存的浏览器画面 |
| `comparison_side_by_side.png` | 左侧参考图，右侧还原截图 |
| `comparison_diff.png` | 红色标出差异，灰色保留页面轮廓 |
| `comparison.json` | 差异像素数、占比、边界、可选的元素明细和阈值判断 |
| `comparison.html` | 读取同目录图片的离线交互报告 |

### 4. 定位偏差并复测

可选的 `--inventory` 读取 [JSON 清单](examples/coverage_inventory.json) 中带有 `bbox` 的元素，按差异占比降序排列。填写了 `reference_size` 时，脚本会先确认它与当前参考图宽高相同。坐标使用原始参考图像素，格式为 `[左, 上, 右, 下]`，不包含右、下边界。嵌套区域独立统计。只做全图对比时省略此参数。

```sh
python scripts/verify_render.py --reference reference.png --render verification_render.png --inventory coverage_inventory.json --threshold 12 --max-diff-ratio 0.02 --out-dir review
```

- 两图尺寸必须一致。透明像素先合成到白底。任一 RGB 通道的绝对差值大于 `--threshold` 时，该像素计为差异。默认值为 12，精确对比时设为 0。
- 差异占比等于差异像素数除以总像素数。默认仅测量。上例允许最多 2% 像素超出颜色容差，适合演示如何设置上限。请按项目需求自行选择。
- 退出码 0 表示完成测量或符合上限，1 表示超过上限且已生成报告，2 表示输入或运行错误。
- 像素指标受字体、渲染环境和动态内容影响。验收时还要逐项检查文字、资产完整性、交互和移动端显示。

## 示例与测试

下载仓库后，直接用浏览器打开任一案例的 `index.html`。

| 案例 | 页面与验证方式 |
| --- | --- |
| [案例 1 · Nexora 企业官网](案例1/README.md) | 通过 SVG 素材演示响应式布局与站内导航。 |
| [案例 2 · 赵玉龙个人作品集](案例2/README.md) | 从两张绿底图提取四个素材，按 101 个区域核验。打开 [compare/index.html](案例2/compare/index.html) 滑动对照原稿、旧版截图和新版网页。 |

### 作品集实测

| 设计原稿 | 新版 Chromium 截图 |
| --- | --- |
| ![作品集原稿](案例2/compare/reference.png) | ![作品集实际渲染](案例2/source/verification_render.png) |

在 1009 × 1337、RGB 通道容差 12 下，整页超出容差的像素占比从旧版的 **22.79%** 降至新版的 **13.08%**。[查看旧版、区域结果和复现步骤](案例2/README.md)。

### 原有视觉示例

<img width="100%" alt="项目视觉示例一" src="https://github.com/user-attachments/assets/5f7feeab-ce36-485b-ac54-52ebb6eb7530" />

<img width="100%" alt="项目视觉示例二" src="https://github.com/user-attachments/assets/1c9cd85b-e818-44a1-a955-93c6a88f30f4" />

部署静态演示时，在仓库根目录运行 `npm run build`。构建脚本将入口、案例页面、样式和素材复制到 `dist/`。直接打开示例无需 Node.js。

运行提取与对比测试。第二条命令另需安装上述 Playwright 和 Chromium，会检查示例在不同宽度下的排版、自动截图与报告交互。

```sh
python -m unittest discover -s tests -v
python tests/browser_smoke.py
```
