import { makeViewer } from "./molecule.js";
import { initTour, mountMuseum } from "./museum.js";
import { mountBrew, brewSources } from "./brew.js";
import { machine, ticks } from "./machine.js";
const $ = (s) => document.getElementById(s),
  all = (s) => [...document.querySelectorAll(s)],
  html = (s, v) => ($(s).innerHTML = v),
  seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(""),
  clamp = (x) => Math.max(0, Math.min(1, x)),
  photos = ASSETS;
function active(id, i) {
  [...$(id).children].forEach((o, j) => {
    o.classList.toggle("active", i === j);
    o.setAttribute("aria-pressed", i === j);
  });
}
function tabs(id, list, fn, start = 0) {
  html(id, list.map((label) => `<button>${label}</button>`).join(""));
  [...$(id).children].forEach(
    (o, i) =>
      (o.onclick = () => {
        active(id, i);
        fn(i);
      }),
  );
  if (start >= 0) $(id).children[start].click();
}
const galleryOrder = initTour({ $, all, html, photos });
// Let the browser land on a shared fragment before enabling in-page animation.
addEventListener(
  "pageshow",
  () => {
    requestAnimationFrame(() =>
      document.documentElement.classList.add("tour-ready"),
    );
  },
  { once: true },
);
$("menu").onclick = () =>
  document.querySelector("nav").classList.toggle("open");
document.onclick = (e) => {
  if (e.target !== $("menu"))
    document.querySelector("nav").classList.remove("open");
};
let audio;
$("sound").onclick = () => {
  if (!audio) {
    audio = new AudioContext();
    let buf = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate),
      a = buf.getChannelData(0),
      s = 0;
    for (let i = 0; i < a.length; i++) {
      s = 0.965 * s + 0.035 * (Math.random() - 0.5);
      a[i] = s * 0.33 + (Math.random() < 0.00032 ? 0.13 : 0);
    }
    let src = audio.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(audio.destination);
    src.start();
  } else audio.state === "running" ? audio.suspend() : audio.resume();
  setTimeout(() => {
    $("sound").lastElementChild.textContent =
      audio.state === "running" ? "音效开" : "音效关";
    $("sound").classList.toggle("active", audio.state === "running");
  }, 100);
};
for (let [id, i] of Object.entries({ branch: 0, raw: 2, pore: 3, aromas: 9 }))
  $(id).src = photos[i];
// The mucilage is a sticky coat, not another solid shell. The thin films
// cannot be resolved separately at whole-fruit scale, so use one bracket.
const anatomy = [
  [
    "外果皮",
    "Exocarp",
    "薄而有光泽的红皮",
    "这是果实最外面的一层皮。很多品种成熟时转红，也有黄色品种。去皮时，外果皮往往会连着一部分果肉一起脱落。",
  ],
  [
    "果肉",
    "Pulp",
    "湿润、带纤维的果肉",
    "剥开薄皮，里面是含水和糖的肉质组织。日晒处理时，果肉和种子一起干燥，但果肉的甜味并不会原样进入咖啡杯。",
  ],
  [
    "果胶层",
    "Mucilage",
    "附着在带壳豆上的黏液",
    "果胶层是果肉靠内富含果胶的黏性部分。图里拉丝、下滴的是黏液，里面的实体是带壳豆。蜜处理会保留一部分黏液一起干燥。",
  ],
  [
    "羊皮层",
    "Parchment",
    "干燥后裂开的纸质硬壳",
    "每粒种子外都有一层坚韧的内果皮，干燥后呈稻草色，能像小船一样裂成壳片。脱壳时去掉的是它，下面还贴着一层更薄的银皮。",
  ],
  [
    "银皮",
    "Silverskin",
    "轻薄、起皱的种皮",
    "银皮是紧贴种子的薄膜，比羊皮层轻薄得多。烘焙时，种子膨胀，部分银皮松脱成碎屑，随气流进入银皮收集器。",
  ],
  [
    "种子",
    "Seed",
    "生豆的平面与圆背",
    "这才是要烘焙的咖啡豆。两粒种子通常以平面相对，平面上有一道纵沟，另一面隆起。种子内部大部分是胚乳，储存着糖类、蛋白质和脂质。",
  ],
];
$("slice").setAttribute("href", photos[1]);
function fruit(i) {
  const [name, en, texture, info] = anatomy[i];
  $("piece").src = photos[10 + i];
  $("piece").alt = texture;
  $("texture").textContent = texture;
  $("latin").textContent = "0" + (i + 1) + "　/　" + en.toUpperCase();
  $("partName").textContent = name;
  $("layerInfo").textContent = info;
  $("peel").value = i * 20;
  $("peel").setAttribute("aria-valuetext", name);
  const [x, y] = [
    [237, 107],
    [218, 79],
    [204, 90],
    [204, 90],
    [204, 90],
    [178, 97],
  ][i];
  const fine = i > 1 && i < 5;
  html(
    "pin",
    `<g fill="none" stroke-linecap="round">${fine ? '<path d="M186 47 Q220 67 196 117 Q187 137 166 141" stroke="#fff9dc" stroke-width="9" opacity=".8"/><path d="M186 47 Q220 67 196 117 Q187 137 166 141" stroke="#285445" stroke-width="2" stroke-dasharray="3 3"/>' : `<circle cx="${x}" cy="${y}" r="5" stroke="white" stroke-width="2" fill="#285445"/>`}<path d="M${x + 4} ${y} L254 ${y} L254 31" stroke="#285445" stroke-width="1.15"/></g><circle cx="254" cy="22" r="11" fill="#234d40"/><text x="254" y="25.6" text-anchor="middle" font-size="10" font-family="Georgia" fill="#fff">0${i + 1}</text>`,
  );
  document.querySelector(".cross figcaption").textContent = fine
    ? "种子外围 · 细层放大见分图"
    : "果实纵剖 · 位置示意";
}
tabs(
  "layers",
  anatomy.map(
    ([name], i) =>
      `<img src="${photos[10 + i]}" alt=""><span><i>0${i + 1}</i>${name}</span>`,
  ),
  fruit,
  3,
);
$("peel").oninput = () => {
  const i = Math.round(+$("peel").value / 20);
  active("layers", i);
  fruit(i);
};
$("cells").src = photos[33];
$("lens").oninput = () => {
  const z = 1 + Number($("lens").value) / 50;
  $("cells").style.transform = `scale(${z})`;
  $("magRead").textContent = z.toFixed(1) + "×";
  $("lens").setAttribute("aria-valuetext", z.toFixed(1) + " 倍");
};
$("lens").oninput();
const chem = [
  "糖类",
  "氨基酸",
  "有机酸",
  "绿原酸",
  "脂质",
  "咖啡因",
  "水分",
  "香气前体",
];
const showCompound = makeViewer($);
tabs("chem", chem, (i) => {
  showCompound(i, chem[i]);
  html(
    "chemInfo",
    [
      "生豆中含蔗糖。烘焙消耗了其中大部分，糖分解形成的物质继续参与反应，带来焦糖和烤面包般的香气。",
      "氨基酸和还原糖发生美拉德反应，产生多种香气分子及褐色物质。烤坚果气息常与吡嗪类物质有关。",
      "柠檬酸、苹果酸等影响酸感。加热既会分解一部分酸，也会形成新的酸，酸质并不等同于单个酸的含量。",
      "这类酚酸酯在烘焙中部分转化为绿原酸内酯等物质，影响苦味与涩感。",
      "油脂能携带部分香气物质。随着细胞壁变脆，油脂更容易迁至表面，深烘豆有时会泛油光。",
      "它有苦味，通常比蔗糖更耐热。杯中苦味还有其他来源，不能靠深浅烘焙判断一杯咖啡的咖啡因剂量。",
      "生豆中残留的水分受热汽化，需要吸收能量。水蒸气和其他气体积聚，推动细胞结构膨胀。",
      "前体不是一种特定成分。糖类、氨基酸、葫芦巴碱等在受热后沿多条反应路径形成新的挥发物。",
    ][i],
  );
});
const S = {
  power: 65,
  wind: 55,
  speed: 55,
  t: 0.62,
  play: false,
  pick: -1,
  spread: 0,
  mode: 0,
  bt: 180,
  color: 0x844923,
};
let rig,
  place = "home";
document.documentElement.style.setProperty("--snapshot", `url(${STILL})`);
const names = [
    "投料斗",
    "烘焙滚筒",
    "驱动电机",
    "加热腔",
    "排风管",
    "前面板",
    "银皮收集器",
    "冷却盘",
    "隔热外壳",
  ],
  descriptions = [
    "拉开闸门，生豆沿进料管落入滚筒。投豆量会改变整批豆子吸收热量的速度。",
    "外层受热，内层叶片随主轴翻动豆子，让它们轮流接触热金属和热空气。剖面模式省略筒壁，露出叶片与轴承位置。",
    "后置电机通过联轴器带动主轴。转速改变豆子被带起和落下的轨迹，影响受热均匀度。",
    "下方热源加热滚筒和空气。火力越大，输入的热量通常越多，但探针显示有滞后。",
    "风机牵引热气和银皮进入管道。风门改变气流，既影响热交换，也影响烟气排出。",
    "左侧视窗看豆色，右侧木柄取样勺取豆闻香，探针连接温度表。下方闸门打开后，熟豆沿斜槽落入冷却盘。",
    "气流在旋风筒中旋转，轻薄的银皮沿壁沉降到收集桶，气体由顶部排出。",
    "出豆后，搅拌臂把豆子摊开，风机抽走余热，减缓继续褐变。",
    "外壳和隔热层减少热量散失。打开剖面可看到主轴和叶片，拆解时环箍随外壳移动。",
  ];
function choose(i) {
  S.pick = i;
  active("parts", i);
  html("partTitle", `0${i + 1}　${names[i]}`);
  html("partInfo", descriptions[i]);
  if (place !== "detail" || matchMedia("(max-width:820px)").matches) {
    html(
      "popup",
      `<button aria-label="关闭">×</button><b>${names[i]}</b><p>${descriptions[i]}</p>`,
    );
    $("popup").hidden = false;
    $("popup").firstElementChild.onclick = closePop;
  }
}
function closePop() {
  html("partTitle", "从投豆到冷却");
  html(
    "partInfo",
    "点击机器或部件名称，查看它如何工作。试试拆解结构，再切换到热流模式跟踪空气的路径。",
  );
  S.pick = -1;
  $("popup").hidden = true;
  active("parts", -1);
}
// One renderer, independent chapter views. Navigation never seeks the timeline.
const views = {
  home: { mode: 0 },
  detail: { mode: 0 },
  thermal: { mode: 3 },
  process: { mode: 4 },
};
function syncView() {
  const i = S.mode;
  if (place === "detail") {
    $("spread").value = S.spread * 100;
    active("modes", i);
  }
  if (!rig)
    $("stage").firstElementChild.src =
      i === 1 ? APART : [2, 3, 4].includes(i) ? CUT : STILL;
  $("explode").lastElementChild.textContent = i === 1 ? "组装复原" : "拆解结构";
  $("explode").classList.toggle("active", i === 1);
  update();
}
function mode(i, spread = +(i === 1)) {
  S.mode = i;
  S.spread = spread;
  S.play = i === 4;
  if (S.play) S.t = 0;
  closePop();
  if (i === 0) rig?.reset();
  syncView();
}
function showView(p) {
  if (place === p) return;
  views[place] = {
    mode: S.mode,
    spread: S.spread,
    pick: place === "detail" ? S.pick : -1,
    camera: rig?.snapshot(),
  };
  place = p;
  const next = views[p];
  S.mode = next.mode;
  S.spread = next.spread ?? 0;
  S.play = false;
  $(p).append($("rig"));
  rig?.restore(next.camera);
  closePop();
  if (next.pick >= 0) {
    choose(next.pick);
    $("popup").hidden = true;
  }
  syncView();
}
$("home").append($("rig"));
try {
  rig = machine($("stage"), S, choose);
} catch (err) {
  console.warn("WebGL unavailable", err.message);
  html(
    "stage",
    `<img class="still" style="width:100%;height:100%;object-fit:contain" src="${STILL}" alt="烘焙机静态图">`,
  );
  document.body.classList.add("fallback");
  all(".tools,#explode,.hint,.live").forEach((o) => (o.style.display = "none"));
  all(".under")[0].lastElementChild.textContent = "静态图 · 无 WebGL";
  all(".under")[0].lastElementChild.style.display = "block";
}
$("minus").onclick = () => rig?.scale(0.85);
$("plus").onclick = () => rig?.scale(1.18);
$("reset").onclick = () => rig?.reset();
$("explode").onclick = () =>
  mode(S.spread > 0 ? (place === "thermal" ? 3 : 0) : 1);
tabs(
  "parts",
  names,
  (i) => {
    if (i === 8 && [2, 3, 4].includes(S.mode)) mode(0);
    choose(i);
    $("popup").hidden = true;
  },
  -1,
);
html("partTitle", "从投豆到冷却");
html(
  "partInfo",
  "点击机器或上方部件名称，查看它如何工作。试试拆解结构，再切换到热流模式跟踪空气的路径。",
);
tabs("modes", ["完整", "爆炸", "剖面", "热流", "烘焙", "自由观察"], mode, -1);
active("modes", 0);
$("spread").oninput = () => {
  let f = $("spread").value / 100;
  mode(f ? 1 : 0, f);
};
function scroll() {
  const current = galleryOrder
    .filter((o) => o.getBoundingClientRect().top < innerHeight * 0.42)
    .at(-1);
  all("nav a").forEach((o) => {
    const on = o.hash === "#" + current?.dataset.room;
    o.classList.toggle("active", on);
    if (on) o.setAttribute("aria-current", "location");
    else o.removeAttribute("aria-current");
  });
  const next =
    { ch3: "detail", ch4: "thermal", ch5: "process" }[current?.id] || "home";
  showView(next);
}
// Controls can be visible before the section heading crosses the scroll threshold.
for (const [id, p] of Object.entries({
  ch3: "detail",
  ch4: "thermal",
  ch5: "process",
})) {
  for (const kind of ["pointerdown", "focusin"])
    $(id).addEventListener(
      kind,
      (e) => {
        if (e.target.closest("button,input,#knobs svg")) showView(p);
      },
      true,
    );
}
addEventListener("scroll", scroll, { passive: true });
addEventListener("resize", scroll);
const params = ["power", "wind", "speed"];
let marks = ticks(28, 45);
html(
  "knobs",
  seq(
    3,
    (i) =>
      `<label><svg viewBox="-31 -31 62 62"><path stroke="#8e704a" d="${marks.minor + marks.major}"/><circle r="21" fill="#294b40" stroke="#b48a54" stroke-width="2"/><path class="arrow" d="M0-10V-19" stroke="#fff2d9" stroke-width="3"/></svg>${["火力", "风门", "转速"][i]}<input type="range" min="${i === 2 ? 20 : 0}" value="${S[params[i]]}"><output></output></label>`,
  ),
);
all("#knobs input").forEach((o, i) => {
  o.oninput = () => {
    S[params[i]] = +o.value;
    o.nextElementSibling.textContent = o.value + (i === 2 ? " rpm" : " %");
    all(".arrow")[i].setAttribute(
      "transform",
      `rotate(${o.value * 2.7 - 135})`,
    );
    update();
  };
  let dial = all("#knobs svg")[i];
  dial.onpointerdown = (e) => {
    dial.setPointerCapture(e.pointerId);
    let x = e.clientX,
      v = +o.value;
    dial.onpointermove = (e) => {
      o.value = v + e.clientX - x;
      o.oninput();
    };
  };
  dial.onlostpointercapture = () => (dial.onpointermove = null);
});
const points = [0, 0.06, 0.31, 0.45, 0.7, 0.745, 0.864, 0.9],
  stages = ["生豆", "脱水", "转黄", "褐变", "一爆", "发展", "二爆", "冷却"],
  explain = [
    "投豆后，较冷的豆子接触预热的滚筒。探针读数先下降再回升，并不是豆芯突然降温。青草气息仍很明显。",
    "水分持续向外迁移、汽化，豆子由青转淡，闻起来像干草。脱水不会在转黄一刻突然停止。",
    "绿色渐退，出现谷物和麦芽气息。多种褐变反应相互重叠，并没有统一的开启温度。",
    "还原糖与氨基酸发生美拉德反应，糖的焦糖化等反应也参与其中。颜色加深，闻到面包和坚果香。",
    "水蒸气与二氧化碳等气体积聚，豆体膨胀、结构开裂，出现脆响。此时内部孔隙更明显。",
    "从一爆开始到出豆称为发展期。调整热量和时间会改变酸甜平衡及焦糖调性。",
    "更高温下热裂解加深，结构进一步破裂，响声更细密。烟熏、苦甜气息可能增强。",
    "出豆并迅速带走热量，减慢反应。豆子仍会在之后一段时间释放二氧化碳。",
  ];
function jump(t) {
  S.t = t;
  S.play = false;
  update();
}
tabs("stages", stages, (i) => jump(points[i]), -1);
$("time").oninput = () => jump(+$("time").value / 1000);
all("#roastBar .play,#ch5 .play").forEach(
  (o, i) =>
    (o.onclick = () => {
      if (!i && S.mode !== 4) return mode(4);
      if (i) showView("process");
      if (S.t >= 1) S.t = 0;
      S.play = !S.play;
      update();
    }),
);
$("magnitude").onclick = () => {
  $("magnitude").textContent = $("specimen").classList.toggle("big")
    ? "− 恢复对照"
    : "＋ 放大断面";
};
html(
  "steam",
  seq(
    6,
    (i) => `<b style="left:${13 + i * 4}%;animation-delay:-${i * 0.36}s"></b>`,
  ),
);
let last = -1,
  graphKey = "";
function temp(t) {
  let h = (S.power - 65) * 0.37 - (S.wind - 55) * 0.1 + (S.speed - 55) * 0.024;
  let bt =
    t < 0.115
      ? 88 + 112 * (1 - t / 0.115) ** 2
      : 88 + 157 * (1 - Math.exp(-2.31 * (t - 0.115))) + h * (t - 0.115);
  let et =
    201 - 43 * Math.sin(Math.min(t / 0.34, 1) * Math.PI) + t * 47 + h * 0.75;
  if (t > 0.9) {
    let k = Math.exp(-20 * (t - 0.9));
    bt = 28 + (temp(0.9)[0] - 28) * k;
    et = 28 + (temp(0.9)[1] - 28) * k;
  }
  return [bt, et];
}
const ror = (t) => (temp(t + 0.001)[0] - temp(t)[0]) / 0.012;
function update() {
  let t = S.t,
    k = points.findLastIndex((x) => x <= t);
  const [bt, et] = temp(t);
  S.bt = place === "thermal" ? temp(0.5)[0] : bt;
  S.color = [
    0xaaa56b, 0xb29851, 0xb7893e, 0x9f5421, 0x894119, 0x632c12, 0x361709,
    0x361709,
  ][k];
  if (last !== k) {
    last = k;
    active("stages", k);
    html(
      "stageName",
      stages[k] +
        "　·　" +
        ["青草", "干草", "麦芽", "面包", "甜香", "焦糖", "烟熏", "余香"][k],
    );
    html("stageInfo", explain[k]);
    $("roasted").src = photos[[2, 2, 4, 5, 6, 7, 8, 8][k]];
  }
  // Contrast around white darkens the bean without tinting the paper.
  const within = clamp((t - points[k]) / ((points[k + 1] ?? 1) - points[k]));
  $("roasted").style.filter = `contrast(${1 + 0.095 * within})`;
  $("roasted").style.transform = `scale(${0.63 + 0.39 * t})`;
  $("pore").style.opacity = 0.12 + 0.88 * clamp((t - 0.27) * 1.57);
  $("pore").style.transform = `scale(${0.72 + 0.28 * t})`;
  html(
    "moist",
    `水分趋势：${t < 0.06 ? "起始" : t < 0.31 ? "快速下降" : t < 0.7 ? "继续下降" : "低位"}　·　孔隙：${t < 0.45 ? "紧密" : t < 0.7 ? "逐渐扩大" : "明显扩张"}`,
  );
  $("pore").style.filter =
    `contrast(${1.02 + t * 0.14}) saturate(${0.5 + t * 0.5})`;
  $("steam").style.opacity = t >= 0.9 ? 0 : Math.sin(t * 3) * 0.7;
  $("steam")
    .getAnimations({ subtree: true })
    .forEach((a) => (S.play ? a.play() : a.pause()));
  $("time").value = t * 1000;
  let sec = Math.round(t * 720);
  html("clock", `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`);
  all("#roastBar .play,#ch5 .play").forEach(
    (o) => (o.textContent = S.play ? "Ⅱ 暂停" : t >= 1 ? "↺ 重播" : "▶ 播放"),
  );
  all(".read").forEach(
    (o) =>
      (o.textContent = `${stages[k]} · BT ${bt.toFixed(1)}°C · ET ${et.toFixed(1)}°C · RoR ${t < 0.12 || t >= 0.9 ? "—" : ror(t).toFixed(1) + " °C/min"} · DTR ${t < 0.7 ? "—" : (((Math.min(t, 0.9) - 0.7) / Math.min(t, 0.9)) * 100).toFixed(1) + "%"}`),
  );
  const key = params.map((k) => S[k]).join(":");
  if (graphKey !== key) {
    graphKey = key;
    html(
      "heatInfo",
      `示例第 6 分钟：豆温 <b>${temp(0.5)[0].toFixed(1)} °C</b>，升温速率 <b>${ror(0.5).toFixed(1)} °C/min</b>。${S.wind === 0 ? "风门已关闭，强制气流演示停止。" : S.power === 0 ? "火力已关闭，蓝点表示未加热的送风。" : S.wind < 35 ? "风量较小，烟气排出较慢。" : "风量增大，热空气和烟气更快穿过系统。"}${S.speed < 45 ? "低转速下，豆子贴壁时间较长。" : "叶片持续把豆子带起，再让它们散落。"}`,
    );
    let graph =
      seq(
        6,
        (i) =>
          `<path d="M38 ${245 - i * 42}h416" stroke="#d4cbb7"/><text x="6" y="${250 - i * 42}">${i * 50}</text><text x="462" y="${250 - i * 42}">${i * 10}</text>`,
      ) + seq(7, (i) => `<text x="${34 + i * 69}" y="268">${i * 2}′</text>`);
    ["#ab5329", "#246255", "#947122"].forEach((c, j) => {
      let line = seq(j === 2 ? 78 : 101, (i) => {
        let a = (i + (j === 2 ? 12 : 0)) / 100;
        return `${i ? "L" : "M"}${38 + a * 416} ${245 - 0.84 * (j === 2 ? ror(a) * 5 : temp(a)[j])}`;
      });
      graph += `<path d="${line}" stroke="${c}" stroke-width="2.4" fill="none" ${j === 2 ? 'stroke-dasharray="5 4"' : ""}/>`;
    });
    html(
      "graph",
      `<g fill="#786950" font-size="13">${graph}<g id="cursor"><path d="M0 20V245" stroke="#342619"/><circle id="marker" r="5" fill="#ab5329"/></g></g>`,
    );
  }
  $("cursor").setAttribute("transform", `translate(${38 + t * 416} 0)`);
  $("marker").setAttribute("cy", 245 - bt * 0.84);
}
all("#knobs input").forEach((o) => o.oninput());
scroll();
if (!rig) {
  $("modes").children[5].hidden = true;
  $("spread").parentNode.hidden = true;
  $("spread").parentNode.style.display = "none";
  $("ch3").querySelector("small").textContent =
    "当前浏览器不支持 WebGL，提供完整、拆解和剖面静态图。热流和烘焙模式仅更新读数。";
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && S.play) {
    S.play = false;
    update();
  }
});
let prev = performance.now();
function frame(now) {
  let dt = (now - prev) / 1000;
  if (dt > 0.03) {
    prev = now;
    if (S.play) {
      S.t = Math.min(1, S.t + Math.min(dt, 1) / 30);
      if (S.t === 1) S.play = false;
      update();
    }
    let rect = $("rig").getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) rig?.draw(Math.min(dt, 0.1));
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
const hues = ["#235947", "#b35930"];
const samples = [
  [22, 77],
  [22, 77],
];
function experiment(type) {
  html(
    "trials",
    seq(
      2,
      (i) =>
        `<div class="trial"><img alt="样本${i + 1}"><div><b style="color:${hues[i]}"></b><p></p><input type="range" value="${samples[type][i]}" aria-label="样本${i + 1}${type ? "发展时间" : "烘焙程度"}"><small>${type ? "一爆后 45 秒　⟶　165 秒" : "极浅　·　浅　·　中　·　中深　·　深"}</small><svg viewBox="0 0 270 55" style="width:100%;display:${type ? "block" : "none"}"></svg></div></div>`,
    ),
  );
  function compare() {
    let pos = (i, r) => [
        Math.sin((i * Math.PI) / 3) * r,
        -Math.cos((i * Math.PI) / 3) * r,
      ],
      poly = (v, c, fill = "none") =>
        `<polygon points="${v.map((r, i) => pos(i, r)).join(" ")}" stroke="${c}" stroke-width="${fill === "none" ? 0.6 : 1.65}" fill="${fill}"/>`;
    let graph =
      seq(5, (i) => poly(Array(6).fill(20 + i * 20), "#c9bca4")) +
      seq(
        6,
        (i) =>
          `<path d="M0 0L${pos(i, 100)}" stroke="#c9bca4" stroke-width=".6"/><text x="${pos(i, 124)[0]}" y="${pos(i, 124)[1] + 4}" text-anchor="middle" font-size="11" fill="#443e32">${["酸质", "甜感", "苦感", "醇厚度", "花果香", "烘焙香"][i]}</text>`,
      );
    all(".trial").forEach((row, i) => {
      samples[type][i] = +row.querySelector("input").value;
      let f = samples[type][i] / 100,
        x = type ? 0.26 + f * 0.52 : f,
        k = Math.round(f * 4);
      row.querySelector("img").src = photos[type ? 6 : 4 + k];
      row.querySelector("b").textContent =
        `样本 ${i + 1}　` +
        (type
          ? `中烘 · 发展 ${Math.round(45 + 120 * f)} 秒`
          : ["极浅烘焙", "浅烘焙", "中烘焙", "中深烘焙", "深烘焙"][k]);
      row.querySelector("p").textContent = type
        ? f < 0.35
          ? "花果香更突出，酸感明亮"
          : f < 0.65
            ? "熟水果、焦糖，酸甜较均衡"
            : "坚果、烤面包，苦感增加"
        : [
            "花香、青柠，也可能有生青感",
            "柑橘、白花，酸质清晰",
            "蜂蜜、焦糖，酸甜均衡",
            "可可、烤榛果，口感厚实",
            "黑巧克力、烟熏，苦感突出",
          ][k];
      let end = 139 + (45 + f * 120) * 0.7;
      row.querySelector("svg").innerHTML =
        `<path d="M4 48H266M139 3V50" fill="none" stroke="#c7b9a0" stroke-dasharray="4"/><path d="M4 46Q65 23 139 17Q${(end + 139) / 2} ${12 - 5 * f} ${end} 5" fill="none" stroke="${hues[i]}" stroke-width="2"/><text x="110" y="42" font-size="10">一爆</text><circle cx="${end}" cy="5" r="3" fill="${hues[i]}"/>`;
      graph += poly(
        [
          92 - 80 * x,
          85 - 63 * Math.abs(2 * x - 1),
          12 + 81 * x,
          30 + 57 * x,
          96 - 87 * x,
          8 + 89 * x,
        ],
        hues[i],
        hues[i] + "2a",
      );
    });
    html("radar", graph);
    const [a, b] = samples[type];
    const lower = a < b ? 1 : 2,
      higher = 3 - lower;
    const difference = type
      ? Math.abs(Math.round(45 + 1.2 * b) - Math.round(45 + 1.2 * a))
      : Math.abs(b - a);
    $("conclusion").textContent = !difference
      ? "两个样本的设置相同，图上的两条线重合了。只移动一个滑块，就能看到差异。"
      : type
        ? `两颗豆子看起来一样深，但样本 ${higher} 在一爆后多烘了 ${difference} 秒。在这组示意中，样本 ${lower} 的花果香更明显，样本 ${higher} 的烘烤香更明显。`
        : `样本 ${lower} 烘得较浅，花果香和酸质更突出；样本 ${higher} 烘得较深，烘烤香和苦感更明显。${Math.abs(a - 50) === Math.abs(b - 50) ? "两者的甜感接近。" : `这次甜感更突出的是样本 ${Math.abs(a - 50) < Math.abs(b - 50) ? 1 : 2}。`}`;
  }
  $("compareGuide").textContent = type
    ? "两颗豆子的最终颜色相近。改变一爆后的时间，看看风味还能差多少。曲线横轴是时间，纵轴是豆温。"
    : "拖动一颗豆子旁的滑块，另一颗留作对照。绿线是样本 1，棕线是样本 2，线越靠外，表示这项感受越强。";
  all(".trial input").forEach((o) => (o.oninput = compare));
  compare();
}
tabs("experiments", ["A　同豆不同烘焙度", "B　同色不同发展时间"], experiment);
mountBrew({ $, html, tabs, active, photos, seq });
mountMuseum({ $, all, html, photos, tabs, seq, active });
scroll();
const refs = [
  ...brewSources,
  ["采收与处理", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9376573/"],
  ["香气的形成", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12224095/"],
  [
    "发展时间与杯测 PDF",
    "https://mdpi-res.com/d_attachment/beverages/beverages-06-00070/article_deploy/beverages-06-00070.pdf",
  ],
  [
    "滚筒设备参考",
    "https://millcityroasters.com/blogs/coffee-roasting-video-library/mc-60-roaster-rundown",
  ],
  ["Anatomy", "https://github.com/wheresryan22/anatomy"],
];
html(
  "refs",
  refs
    .map(
      ([n, url]) =>
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${n} ↗</a>`,
    )
    .join(""),
);
