# Coffee Atlas · 一颗咖啡豆的风味之旅

**[进入数字博物馆](https://starrysea1412.github.io/coffee-atlas/)**　·　[拆开烘焙机](https://starrysea1412.github.io/coffee-atlas/#ch3)　·　[看六种咖啡机](https://starrysea1412.github.io/coffee-atlas/#ch7)　·　[细看三把咖啡壶](https://starrysea1412.github.io/coffee-atlas/#archive)

[![咖啡博物馆首页，一台绿漆黄铜的滚筒式烘焙机](docs/preview.jpg)](https://starrysea1412.github.io/coffee-atlas/)

咖啡为什么能喝出花果香？一台滚筒烘焙机怎样让每颗豆子都受热？沿着八座展馆，从枝头上的果实走到十八世纪的咖啡桌。转动分子模型，拆开烘焙机，或者把两颗烘成相近颜色的豆子放在一起，看看它们经历了怎样不同的烘焙过程。

*An interactive coffee museum in Chinese. Explore a coffee cherry, a 3D drum roaster and historical coffee pots in one self-contained HTML file.*

## 展馆导览

| 展馆 | 动手试试 |
| --- | --- |
| [01 植物](https://starrysea1412.github.io/coffee-atlas/#ch1) | 剥开咖啡果，转动蔗糖、氨基酸等代表分子的球棍模型。 |
| [02 产地](https://starrysea1412.github.io/coffee-atlas/#origin) | 点选迁徙站点，沿地图拖动纬线，再切换品种比较同一纬度下的海拔分档。 |
| [03 处理](https://starrysea1412.github.io/coffee-atlas/#processHall) | 逐步对比日晒、水洗与蜜处理。 |
| [04 烘焙](https://starrysea1412.github.io/coffee-atlas/#ch3) | 拖动拆解滑块，调节火力、风门和转速，暂停观察一爆。 |
| [05 机械](https://starrysea1412.github.io/coffee-atlas/#ch7) | 比较滴滤壶、摩卡壶、蒸汽机、杠杆机、泵压机和全自动机。 |
| [06 萃取](https://starrysea1412.github.io/coffee-atlas/#extract) | 沿双锅炉意式机剖面追踪水路，试算粉液比。 |
| [07 感官](https://starrysea1412.github.io/coffee-atlas/#ch6) | 比较烘焙程度和发展时间对风味的影响。 |
| [08 文化](https://starrysea1412.github.io/coffee-atlas/#culture) | 沿版画找杯碟，放大三把咖啡壶上的铰链、画框与把手。 |

## 离线打开

下载仓库后，双击 [docs/index.html](docs/index.html) 即可。网页内嵌图片、字体、三维渲染代码和数据，无需账号、服务端或 API Key。点击外部参考资料时需要联网。浏览器无法使用 WebGL 时，烘焙机会切换到三张静态视图，三维旋转和粒子效果停用。

## 修改与构建

在仓库根目录使用 Node.js 22 和 npm。首次安装依赖需要联网。

```sh
git clone https://github.com/StarrySea1412/coffee-atlas.git
cd coffee-atlas
npm ci
npm run build
```

构建入口是 `build.cjs`。直接修改 `src/` 后重新构建即可。本站由 GitHub Pages 从 `main` 分支的 `docs/` 目录发布，提交改动时请一起更新构建后的 `docs/index.html`。

| 路径 | 内容 |
| --- | --- |
| `src/index.html`、`src/style.css` | 页面结构、排版和移动布局 |
| `src/app.js`、`src/machine.js` | 交互状态、教学曲线、Three.js 烘焙机与热流 |
| `src/museum.js`、`src/origin.js`、`src/molecule.js` | 展馆导航、地图、处理工序与可旋转分子 |
| `src/brew.js` | 器具目录、SVG 意式机剖面与萃取示意 |
| `src/exhibit.js`、`src/reader.js` | 版画和器物展签、缩略定位、鼠标与触屏查看器 |
| `tests/` | Chrome 浏览器交互测试和外部链接检查 |

## 浏览器测试

`npm test` 会重新构建页面，依次运行十组浏览器测试。测试使用本地 Chrome 或 Chromium，可用环境变量 `CHROME` 指定可执行文件。测试中的手机尺寸与手势由 Chromium 模拟。

- `npm run test:origin` 在四种视口下拖动滑块和地图纬线，检查三个品种、九个地点及海拔分档。`node tests/origin.cjs https://starrysea1412.github.io/coffee-atlas/` 可对公开版运行同一组检查。
- `npm run test:reader` 单独检查藏品查看器及取景框位置。
- `npm run test:links` 联网检查馆藏和参考资料，输出各站响应。部分站点可能要求浏览器验证。
- `npm run test:site` 从公开网址检查首页、深链接、八馆导航和交互。也可用 `node tests/site.cjs https://example.org/coffee-atlas/` 指向自己的部署。

## 资料与许可

原创程序代码使用 [MIT 许可](LICENSE)。感谢 [Anatomy](https://github.com/wheresryan22/anatomy)、[Three.js](https://threejs.org/) 和 [The Met Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access)。字体、图库、数据和合成插图的来源与使用范围见 [ASSETS.md](ASSETS.md)。

烘焙曲线、风味图与水路数据用于解释概念。实机参数应以设备说明和实际测量为准。反馈问题时，请附上展馆链接、浏览器版本、屏幕尺寸和复现步骤。
