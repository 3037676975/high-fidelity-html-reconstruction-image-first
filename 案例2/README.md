# 案例 2 · 赵玉龙个人作品集

打开 [index.html](index.html) 查看作品集。导航、案例详情和项目切换均可使用。“联系我”只在本地填写和复制内容，不会发送消息。

[滑动对比页](compare/index.html)以左侧原稿为参照，右侧可在新版实时网页和原先的 HTML 截图之间切换。也可以选择并排或差异叠加。原稿及旧版截图只供对比页使用，作品集页面独立渲染。

## 还原效果

| 设计原稿 | 旧版截图 | 新版 Chromium 截图 |
| --- | --- | --- |
| ![设计原稿](compare/reference.png) | ![旧版](compare/old.png) | ![新版](source/verification_render.png) |

[GitHub Actions 实测记录](https://github.com/3037676975/high-fidelity-html-reconstruction-image-first/actions/runs/49593668905)使用提交 `ad970b2` 的页面。旧版为原始对照图右侧的截图，新版由 Chromium 在 1009 × 1337、像素比 1 下渲染。下表统计各区域内超出 RGB 容差 12 的像素比例，数值越低表示差异越小。

| 区域 | 旧版 | 新版 |
| --- | ---: | ---: |
| 整页 | 22.79% | 13.08% |
| 首屏整体 | 32.04% | 16.17% |
| 人物肖像 | 58.89% | 26.14% |
| 内容社区产品升级预览 | 81.46% | 71.29% |

整页超出容差的像素从 307,435 个减至 176,396 个。人像和项目缩略图均为重新生成的素材，局部细节仍有差异。不同浏览器的字体渲染和抗锯齿也会影响统计结果。

## 素材

- [覆盖清单](coverage_inventory.json)记录了 1009 × 1337 原稿中 101 个区域的位置。
- [提取预览](source/asset_preview.png)和[素材清单](source/asset_manifest.json)对应两张绿底素材图。人像和项目缩略图参照设计重新生成，五官、签名和缩略图细节会有偏差。
- `assets/` 内的 Noto Sans CJK SC 为页面所需字形的子集，附有 [SIL 字体授权](assets/OFL.txt)。内容和经历按示例展示。

## 复现

在仓库根目录执行。提取结果写入新的 `review/` 目录，页面原有素材保持不变。

```sh
python -m pip install -r requirements.txt
python scripts/extract_green_source_assets.py --source 案例2/source/green_source.png --source 案例2/source/green_source_02.png --expected-count 4 --recrop-padding 0 --edge-mode strong --out-dir review/assets --manifest review/manifest.json --preview review/preview.png
```

比较旧截图和新网页时使用同一份原稿、检查区域与 RGB 通道容差 12。原图尺寸和像素比保持一致。若任一通道绝对差大于 12，该像素就会被标记。字体及抗锯齿效果会因环境而异。

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/verify_render.py --reference 案例2/compare/reference.png --render 案例2/compare/old.png --inventory 案例2/coverage_inventory.json --out-dir review/previous
python scripts/verify_render.py --reference 案例2/compare/reference.png --html 案例2/index.html --inventory 案例2/coverage_inventory.json --out-dir review/current
```

分别打开两份报告目录中的 `comparison.html`。GitHub Actions 也会对打包后的作品集执行相同检查，并将双版本报告作为 `portfolio-comparisons` 保留 14 天。
