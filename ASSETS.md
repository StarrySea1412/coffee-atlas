# Coffee Atlas 的素材、数据和许可

[MIT](LICENSE) 覆盖本项目的原创程序代码。以下资源保留各自的来源和许可。页面中的外部参考链接不代表机构对本项目的背书。

## 代码和字体

- `anatomy/kit/iso-kit.mjs` 取自 [Anatomy 的固定版本](https://github.com/wheresryan22/anatomy/tree/1482e8469b0a9e0d8cc18ea2740a01423d29ae80)，版权及 MIT 条款见 [anatomy/LICENSE](anatomy/LICENSE)。烘焙机使用其圆角轮廓和仪表刻度函数。完整设计资料和示例可从上游该版本获取。
- [Three.js](https://github.com/mrdoob/three.js) 及 RoomEnvironment 由 npm 安装并打包，见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
- `src/title.ttf` 为 Noto Serif SC 子集，遵循 [SIL Open Font License 1.1](OFL.txt)。
- `docs/index.html` 内嵌上述许可，离线分发时请保留。

## 插图和馆藏

| 文件 | 来源与范围 |
| --- | --- |
| `src/0.webp` 至 `src/33.webp` | 使用 Image 2.6 制作的教学合成插图，经裁剪、压缩后在展馆中使用。包含果实、生豆、胚乳、烘焙程度、处理工序和六类冲煮器具。插图不提供实测或鉴定依据。项目的 MIT 许可不涵盖这些图片。单独转载或商用前请核实适用的生成服务条款，或替换为自行授权的图片。 |
| `src/static.webp`、`src/apart.webp`、`src/cut.webp`、`docs/preview.jpg` | 本项目三维烘焙机的完整、拆解、剖面视图及首页截图。 |
| `src/met*.webp` | 纽约大都会艺术博物馆 [Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access) 公共领域作品图像。四份记录的 `isPublicDomain` 均为 `true`。展签中使用手绘轮廓遮罩或局部裁切，查看器保留完整画幅。 |

馆藏作品的作者、尺寸、署名、图像地址和原始记录保存在 [collection.json](src/collection.json)。

- [戴面具喝咖啡的人 · 1979.525.1](https://www.metmuseum.org/art/collection/search/335297) ，1775 年，乔瓦尼·大卫。图像为 1127 × 1600 像素。
- [鎏金盖咖啡壶 · 1974.356.424](https://www.metmuseum.org/art/collection/search/205976) ，1723–1726 年，迈森瓷厂。图像为 581 × 624 像素。
- [人物纹咖啡壶 · 1974.356.474](https://www.metmuseum.org/art/collection/search/206004) ，约 1715–1740 年，迈森瓷厂。图像为 468 × 700 像素。放大后可见原图颗粒。
- [银制咖啡壶 · 2006.446](https://www.metmuseum.org/art/collection/search/2146) ，约 1795 年，约瑟夫·理查森二世。图像为 1203 × 1600 像素。

## 数据与进一步阅读

- `src/land.js` 使用 [Natural Earth 陆地轮廓](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson) 的简化投影，公共领域。迁徙路线为示意。
- 产地馆的迁徙史和海拔参考值取自 World Coffee Research 的 [巴拿马瑰夏](https://varieties.worldcoffeeresearch.org/varieties/geisha-panama)、[波旁](https://varieties.worldcoffeeresearch.org/varieties/bourbon) 和 [SL28](https://varieties.worldcoffeeresearch.org/varieties/sl28) 档案，参见各页面的 Optimal Altitude 和 History。演示范围为南北纬 23° 之间，精度为 0.1°。目录在 5° 处的两段标注相接，演示把 5° 计入靠近赤道的一档，15° 计入中间一档。南北半球按距赤道的纬度分档。距离按每纬度约 111 公里估算，站点表示地区的近似位置。
- `src/molecules.json` 收录 [PubChem](https://pubchem.ncbi.nlm.nih.gov/) 的 8 个计算构象，CID 为 5988、5950、311、1794427、5280450、2519、962、5570。使用 PUG REST 的 `record_type=3d` 响应，取第一个构象并将原子索引改为从 0 开始。模型展示一个代表分子的构型，不表示在生豆中的含量或分布。
- [采收与处理](https://pmc.ncbi.nlm.nih.gov/articles/PMC9376573/)、[烘焙香气](https://pmc.ncbi.nlm.nih.gov/articles/PMC12224095/)、[同豆色下的发展时间与杯测](https://doi.org/10.3390/beverages6040070) 为科学阅读资料。风味图使用示意数据。
- 咖啡机沿革和萃取展签参考 [MUMAC](https://www.mumac.it/en/rooms)、[MoMA](https://www.moma.org/collection/works/118645)、[Smithsonian](https://americanhistory.si.edu/collections/object/nmah_323628) 和 [La Marzocco](https://www.lamarzocco.com/sg/en/using-espresso-brew-ratios/)。
