import { exhibit } from "./exhibit.js";
import { mountOrigins } from "./origin.js";
import collection from "./collection.json";
import { brewSources } from "./brew.js";
const rooms = [
  ["ch1", "植物馆", "咖啡，本来是一颗果实", "BOTANY", "从果皮到胚乳"],
  ["origin", "产地馆", "咖啡树的迁徙", "ORIGINS", "三条品种路线"],
  [
    "processHall",
    "处理馆",
    "晒干之前，留下什么？",
    "PROCESSING",
    "三种处理，同一批果实",
  ],
  ["ch3", "烘焙馆", "解剖一台咖啡烘焙机", "ROASTING", "拆开滚筒，追踪热流"],
  ["ch7", "机械馆", "咖啡机的百年变奏", "MACHINES", "从蒸汽到电泵"],
  [
    "extract",
    "萃取馆",
    "一杯浓缩是怎么来的？",
    "EXTRACTION",
    "水路剖面与粉液比",
  ],
  ["ch6", "感官馆", "同一批豆，两种风味", "SENSORY", "对照烘焙风味"],
  ["culture", "文化馆", "版画里的咖啡桌", "CULTURE", "从版画到咖啡壶"],
];
const link = (text, url) =>
  `<a class="originLink" target="_blank" rel="noopener noreferrer" href="${url}">${text} ↗</a>`;
export function initTour({ $, all, html }) {
  const lines = rooms.map(([id, n, title, en, hint], i) => {
    let sec = $(id);
    sec.dataset.room = id;
    sec.querySelector(".heading").innerHTML =
      `<span class="number">0${i + 1}</span><div><div class="eyebrow">${en}　/　${n}</div><h2>${title}</h2></div>`;
    return `<a href="#${id}"><em>0${i + 1}</em><b>${n}</b><span>${hint}　↘</span></a>`;
  });
  document.querySelector("nav").innerHTML = rooms
    .map(([id, name]) => `<a href="#${id}">${name}</a>`)
    .join("");
  html(
    "guide",
    `<div class="eyebrow">VISITOR GUIDE　 /　 常设展览</div><div class="lineup">${lines.join("")}</div><div class="shortcuts">专题直达　<a href="#ch2">生豆化学</a><a href="#ch4">热量传递</a><a href="#ch5">烘焙时间轴</a><a href="#archive">三把咖啡壶</a></div>`,
  );
  for (const [id, parent, num, title] of [
    ["ch2", "ch1", "01 B", "风味藏在哪里？"],
    ["ch4", "ch3", "04 B", "热量如何改变咖啡豆？"],
    ["ch5", "ch3", "04 C", "烘焙过程中发生了什么？"],
  ]) {
    const el = $(id);
    el.dataset.room = parent;
    el.classList.add("annex");
    el.querySelector(".heading").innerHTML =
      `<span class="number">${num}</span><h2>${title}</h2>`;
  }
  return all("main>section");
}
export function mountMuseum({ $, html, all, photos, tabs, seq, active }) {
  const citation = (id, text, url) =>
    $(id).insertAdjacentHTML(
      "beforeend",
      `<div class="inks">${link(text, url)}</div>`,
    );
  html(
    "species",
    `<details><summary>再看一层　/　物种与品种是一回事吗？</summary><p>阿拉比卡（Coffea arabica）和中果咖啡（Coffea canephora，常称罗布斯塔）属于不同物种。波旁、SL28 和这里提到的巴拿马瑰夏，都是阿拉比卡的栽培品种。一个品种能被带到不同国家，一个产区也可以种许多品种。</p>${link("World Coffee Research · 品种目录", "https://varieties.worldcoffeeresearch.org/")}</details>`,
  );
  const science = "https://pmc.ncbi.nlm.nih.gov/articles/PMC9376573/";
  citation("ch2", "采前与采后因素综述", science);
  citation(
    "ch3",
    "滚筒设备 · Mill City Roasters",
    "https://millcityroasters.com/blogs/coffee-roasting-video-library/mc-60-roaster-rundown",
  );
  citation(
    "ch5",
    "烘焙香气研究 · 开放全文",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC12224095/",
  );
  citation("extract", ...brewSources[3]);
  mountOrigins({ $, html, all, tabs, link });
  // Harvest and the finished seed are common to all three paths. In between,
  // show the actual material retained or removed for each processing method.
  const methods = ["日晒", "水洗", "蜜处理"];
  const steps = [
    [
      "采收",
      "从同一批果实出发",
      [[28, "采摘成熟果，分选后再分成三份。此时，种子都包在果皮和果肉里。"]],
    ],
    [
      "分选与去皮",
      "先看果皮有没有留下",
      [
        [29, "整颗保留", "挑出杂物和不合格果，保留外果皮。"],
        [30, "去皮去果肉", "机械去掉外皮和大部分果肉，准备去除黏液。"],
        [31, "保留部分黏液", "去皮后让一部分果胶留在带壳豆表面。"],
      ],
    ],
    [
      "干燥",
      "干燥时，种子外面包着什么？",
      [
        [22, "深色干果", "整果干燥，果皮变皱，果肉也随之干缩。"],
        [23, "浅色带壳豆", "去除黏液后干燥，外面仍有羊皮层。"],
        [
          24,
          "带干黏液的壳豆",
          "保留的黏液和羊皮层一起干燥，表面常有斑驳的颜色。",
        ],
      ],
    ],
    [
      "脱壳",
      "看壳片，也看从里面脱出的豆子",
      [
        [25, "干果壳与羊皮层", "整颗干果脱壳，去掉干果皮、干果肉和羊皮层。"],
        [
          26,
          "薄而干的羊皮层",
          "果肉和黏液已在前面去除，此时脱去纸质的羊皮层。",
        ],
        [27, "带干黏液的羊皮层", "脱去羊皮层时，附着的干黏液也随壳片分离。"],
      ],
    ],
    [
      "生豆",
      "三条路径，最后留下的都是种子",
      [
        [
          32,
          "壳片已去除，部分银皮仍可能贴在豆表或纵沟里。三批生豆外观可能很接近，不能只凭颜色判断处理法。",
        ],
      ],
    ],
  ];
  html(
    "processHallView",
    `<div id="steps" class="tabs" aria-label="处理工序"></div><div id="processPlate" aria-live="polite"></div><div class="row"><button class="play" id="prevStep">← 上一步</button><input type="range" min="0" max="4" id="stepSlider" aria-label="处理工序"><button class="play" id="nextStep">下一步 →</button></div><small>以同一批咖啡果为例。图中壳片、颜色和种子数量仅作结构示意，不是处理法的鉴别标准。</small>`,
  );
  function step(i) {
    const [label, title, images] = steps[i];
    $("stepSlider").value = i;
    $("stepSlider").setAttribute("aria-valuetext", label);
    active("steps", i);
    $("prevStep").disabled = i === 0;
    $("nextStep").disabled = i === 4;
    const common = images.length === 1;
    html(
      "processPlate",
      `<div class="stageTitle">${title}</div><div class="tracks ${common ? "shared" : ""}">${images.map(([id, name, detail], j) => (common ? `<article><img src="${photos[id]}" alt="${label}"><p>${name}</p></article>` : `<article><b>0${j + 1}　${methods[j]}</b><img src="${photos[id]}" alt="${methods[j]} · ${name}"><h4>${name}</h4><p>${detail}</p></article>`)).join("")}</div>`,
    );
  }
  tabs(
    "steps",
    steps.map((s) => s[0]),
    step,
    3,
  );
  $("stepSlider").oninput = () => step(+$("stepSlider").value);
  $("prevStep").onclick = () => step(+$("stepSlider").value - 1);
  $("nextStep").onclick = () => step(+$("stepSlider").value + 1);
  citation("processHall", "处理过程与感官质量 · 研究综述", science);
  const eras = ["约 1939", "1933", "20 世纪初", "1940 年代末", "1961", "当代"],
    chron = [2, 1, 0, 3, 4, 5];
  const labels = [
    [
      "铝制滴滤壶",
      "Smithsonian NMAH · nmah_323628",
      "美国　/　约 1939 年",
      "观察上下分离的容器。上壶负责分配水，下壶既接住咖啡，也可以拿到桌上倒进杯中。",
    ],
    [
      "Alfonso Bialetti · Moka Express",
      "MoMA 431.2008　/　1933 年设计，2008 年制",
      "铝、塑料　/　21.3 × 18.7 × 11 cm",
      "经济大萧条时期，进咖啡馆成了开销。可以放在炉灶上的小壶，让意大利家庭有了另一种选择。",
    ],
    [
      "蒸汽时代",
      "MUMAC · 第一展厅",
      "类型研究　/　锅炉与阀门",
      "先找蒸汽压力的来源。高耸的锅炉外形，也给金属装饰留出了空间。",
    ],
    [
      "杠杆时代",
      "MUMAC · 战后展厅",
      "类型研究　/　活塞和弹簧",
      "观察长柄的长度。操作者施力的距离变长，向下压水的活塞只走一小段。",
    ],
    [
      "Faema E61 · 技术节点",
      "1961 年　/　电泵",
      "技术史　/　左图仅示意泵压原理",
      "将动力交给泵后，手柄依旧用来锁定粉碗。不要把这个短柄和压动活塞的长杠杆混为一谈。",
    ],
    [
      "自动化吧台",
      "MUMAC · 当代展厅",
      "类型研究　/　控制与感应",
      "试想拿掉外壳：你会先找到豆仓、研磨器，还是压制和推出粉饼的冲煮单元？",
    ],
  ];
  html(
    "era",
    `<small>选择年代，联动下方的器具与展签。</small><div id="dates"></div>`,
  );
  const objectButtons = all("#gallery button");
  function plaque(i) {
    active("dates", chron.indexOf(i));
    let [title, reg, material, story] = labels[i];
    html(
      "catalogue",
      `<div><div class="eyebrow">${i < 2 ? "OBJECT RECORD　/　馆藏档案" : "STUDY　/　技术观察"}</div><h3>${title}</h3><p>${reg}<br>${material}</p></div><p>${story}</p>`,
    );
    html("labelSource", link(...brewSources[i === 0 ? 2 : i === 1 ? 1 : 0]));
  }
  objectButtons.forEach((o, i) => o.addEventListener("click", () => plaque(i)));
  tabs(
    "dates",
    chron.map((i) => eras[i]),
    (j) => objectButtons[chron[j]].click(),
    4,
  );
  exhibit({ $, html, all, collection, link });
  $("toMoka").onclick = () => objectButtons[1].click();
}
