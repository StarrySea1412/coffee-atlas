import { ticks } from "./machine.js";
export const brewSources = [
  ["MUMAC · 六个展厅", "https://www.mumac.it/en/rooms"],
  ["MoMA · 摩卡壶", "https://www.moma.org/collection/works/118645"],
  [
    "史密森尼 · 滴滤壶",
    "https://americanhistory.si.edu/collections/object/nmah_323628",
  ],
  [
    "La Marzocco · 粉液比",
    "https://www.lamarzocco.com/sg/en/using-espresso-brew-ratios/",
  ],
];
const objects = [
  [
    "重力滴滤壶",
    "GRAVITY　 /　 约 1939 年馆藏实例",
    "热水倒入上层，靠重力穿过咖啡粉，滤出的咖啡落进下壶。滤孔、滤纸和研磨共同决定流速。电动滴滤机接手了加热与布水，粉层仍主要靠重力排液。",
    "上层布水　↓　粉层与滤器　↓　下壶",
    "史密森尼收藏的一把美国铝制滴滤壶由上下两部分组成，上层水室底部自带细孔滤器，内部有一个可取出的压片。分开看，就能分清哪里装水、哪里装粉。",
    2,
  ],
  [
    "摩卡壶",
    "MOKA　 /　 1933 年设计",
    "水从下壶出发。加热使密闭下壶内的气体压力上升，把热水沿漏斗推过咖啡粉，最后从中央导管流入上壶。它能煮出浓郁的咖啡，但不是泵压意式机。",
    "下壶　↑　漏斗粉篮　↑　上壶",
    "MoMA 把这件铝制八角壶收进建筑与设计馆藏。1933 年是设计年份，这件编号 431.2008 的藏品则制于 2008 年。",
    1,
  ],
  [
    "立式蒸汽咖啡机",
    "STEAM　 /　 20 世纪初",
    "直立的大铜筒里是锅炉。早期机型利用锅炉内的蒸汽压力推动热水穿过咖啡粉。提高压力也会牵动水温，水温与冲煮压力难以分别调整。",
    "立式锅炉　→　阀门　→　冲煮头",
    "MUMAC 第一展厅从早期工业化与新艺术风格讲起。看机器顶部的穹顶和闪亮金属：这台摆在吧台上的机器也在向客人展示新技术。",
    0,
  ],
  [
    "杠杆活塞机",
    "LEVER　 /　 20 世纪 40 年代末",
    "长柄连接活塞。手动直压机由人直接施力；弹簧机先压缩弹簧，再由弹簧推动活塞。冲煮压力不必再完全依赖锅炉蒸汽。",
    "热水入缸　→　活塞加压　→　粉饼",
    "MUMAC 把杠杆机放在战后意式浓缩变化的故事中。更高的冲煮压力让杯面出现标志性的细泡层 crema，但泡沫厚度并不能单独证明咖啡好喝。",
    0,
  ],
  [
    "泵压半自动机",
    "PUMP　 /　 1961 年的转折",
    "电泵提供压力，咖啡师准备粉饼并决定何时结束萃取。机器可以采用单锅炉、热交换器或双锅炉结构。下面的剖面只展示其中一种。",
    "水源　→　泵　→　加热系统　→　冲煮头",
    "1961 年推出的 Faema E61 用容积泵建立冲煮压力。操作员不用再靠长杠杆完成每一杯的加压，水的输送与加热可以分开设计。",
    0,
  ],
  [
    "豆到杯全自动机",
    "BEAN TO CUP　 /　 当代",
    "按键后，磨豆机把咖啡粉送入冲煮单元。活塞形成粉饼，泵送入热水。萃取结束后，机器把湿粉饼顶进废渣盒。不同机型的奶路和清洗方式并不相同。",
    "豆仓　→　研磨　→　冲煮单元　→　排渣",
    "从可以看见的杠杆到机内自动运行的冲煮单元，改变的是谁来完成每一步。观察 MUMAC 后期展厅里的机器形态，再对照今天的按键菜单。",
    0,
  ],
];
const parts = [
  [
    "水箱",
    "储存常温水。图中两条水路共用水箱和泵；接自来水的商用机可能没有独立水箱。",
  ],
  [
    "水泵",
    "泵推动水流，粉饼和管路的阻力使压力建立。泵标称的最大压力不等于冲煮时粉饼处的实际压力。",
  ],
  [
    "冲煮锅炉",
    "加热并储存冲煮用水，温控系统调节加热功率。它和旁边产生蒸汽的锅炉各自控温。",
  ],
  [
    "冲煮头",
    "阀门让热水流向分水网，再铺到粉饼上。图中采用三通阀，停泵后残余压力经泄压通道释放到滴水盘。",
  ],
  [
    "手柄与粉碗",
    "手柄把带孔粉碗锁在冲煮头下方。水穿过压实的咖啡粉，溶解并携带部分物质，从粉碗底部流出。",
  ],
  [
    "蒸汽锅炉",
    "锅炉上方留有蒸汽空间。水位降低时会补水，产生的蒸汽通过单独的阀门送往蒸汽棒，不经过咖啡粉。",
  ],
  [
    "蒸汽棒",
    "蒸汽从喷嘴进入奶缸。靠近液面时引入少量空气，随后借助旋流细化气泡。这里的动画表示蒸汽流动，不是水直接注入咖啡。",
  ],
  [
    "滴水盘",
    "接住冲煮头滴落的水和三通阀排出的残液。这条排水支路与进入咖啡杯的液体分开。",
  ],
];
function drawing(seq) {
  const gradients = [
    ["paint", "#103229", "#346456", "#15372e"],
    ["brass", "#8b5426", "#ffdc90", "#a56b30"],
    ["nickel", "#716c62", "#fcf6e6", "#8a8173"],
    ["copper", "#86401d", "#eca264", "#96461f"],
  ];
  const rect = (x, y, w, h, r, c) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c[0] === "#" ? c : "url(#" + c + ")"}" stroke="#493625" stroke-width="1.4"/>`;
  const screw = (x, y) =>
    `<g transform="translate(${x} ${y})"><circle r="4" fill="url(#nickel)" stroke="#241b16"/><path d="M-2 2L2-2" stroke="#555"/></g>`;
  const pipe = (id, d, color) =>
    `<path d="${d}" stroke="#251d18" stroke-width="13"/><path d="${d}" stroke="url(#nickel)" stroke-width="10"/><path d="${d}" stroke="${color}" stroke-width="5"/><path id="${id}" d="${d}" stroke="#fff8e1" stroke-width="3" stroke-dasharray="3 13" opacity="0"/>`;
  const part = (i, x, y, body) =>
    `<g class="component" role="button" tabindex="0" aria-label="${parts[i][0]}" data-part="${i}">${body}<circle cx="${x}" cy="${y}" r="14" fill="#fff7dc" stroke="#93622b" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#1a4137" font-size="15" font-weight="bold">${i + 1}</text></g>`;
  const vessel = (x, y, h, c, name) =>
    `<g transform="translate(${x} ${y})">${rect(0, 0, 113, h, 29, "copper")}${rect(12, 13, 89, h - 26, 17, "#452c20")}<path fill="${c}" d="M14 ${h - 30}V${name === "STEAM" ? 68 : 34}q26 -7 46 0t39 0V${h - 30}q0 15-14 15H28q-14 0-14-15"/><path d="M28 ${h - 2}v-36q0-13 10-13t10 13v9q0 8 10 8t10-8v-9q0-13 10-13t10 13v36" stroke="#ffbe6b" stroke-width="5" fill="none"/>${rect(-4, 6, 121, 8, 3, "brass")}${rect(-4, h - 14, 121, 8, 3, "brass")}<text x="56" y="${h * 0.53}" text-anchor="middle" font-size="13" fill="#fffbe5" letter-spacing="2">${name}</text></g>`;
  const t = ticks(25, 40);
  return `<svg viewBox="0 0 660 505" aria-label="双锅炉水路剖面图"><defs>${gradients.map(([n, a, b, c]) => `<linearGradient id="${n}"><stop stop-color="${a}"/><stop offset=".24" stop-color="${b}"/><stop offset=".78" stop-color="${c}"/><stop offset="1" stop-color="${a}"/></linearGradient>`).join("")}</defs>
 <ellipse cx="328" cy="481" rx="291" ry="10" fill="#5f4722" opacity=".16"/>${rect(60, 450, 68, 30, 8, "paint")}${rect(507, 450, 68, 30, 8, "paint")}${rect(38, 52, 522, 396, 28, "paint")}${rect(51, 67, 491, 255, 16, "#282b25")}${rect(183, 285, 308, 154, 9, "nickel")}${rect(192, 294, 290, 142, 7, "#49443c")}${rect(31, 44, 532, 14, 5, "brass")}${rect(48, 33, 500, 11, 3, "nickel")}${seq(43, (i) => rect(60 + i * 11.1, 33, 4, 9, 1, "#514537"))}
 <g fill="none" stroke-linejoin="round" stroke-linecap="round">${pipe("inlet", "M108 213V244", "#4b9abd")}${pipe("feed", "M154 266H177V112Q177 96 193 96H223", "#4b9abd")}${pipe("refill", "M177 225H204V243H386V211H408", "#4b9abd")}${pipe("outlet", "M336 112H354Q366 112 366 124V268H308V295", "#dc7d35")}${pipe("wandFlow", "M467 85V73H547Q582 73 582 111V248Q582 262 592 272L615 300V372", "#fff4cc")}${pipe("drain", "M269 314H220V437", "#708c83")}</g>
 ${part(0, 73, 92, `${rect(68, 90, 83, 124, 9, "#d6e0d5")}<path d="M74 130 Q90 124 110 130 T145 130V207H74Z" fill="#6ea6b8"/>${seq(8, (i) => `<path d="M76 ${112 + i * 12}h${i % 2 ? 11 : 19}" stroke="#30505a"/>`)}${rect(63, 80, 93, 13, 4, "nickel")}`)}
 ${part(1, 68, 263, `${rect(67, 244, 89, 48, 12, "nickel")}${seq(6, (i) => rect(79 + i * 8, 241, 4, 54, 1, "paint"))}${rect(130, 249, 26, 38, 3, "brass")}`)}
 ${part(2, 232, 92, vessel(222, 82, 145, "#b45c2a", "BREW"))}${part(5, 418, 94, vessel(407, 84, 158, "#b26336", "STEAM"))}
 ${part(3, 257, 292, `${rect(263, 282, 90, 21, 4, "brass")}${rect(251, 302, 114, 17, 3, "nickel")}${rect(260, 319, 96, 12, 3, "brass")}${seq(12, (i) => `<circle cx="${269 + 7 * i}" cy="324" r="1.7"/>`)}`)}
 ${part(4, 260, 348, `${rect(343, 334, 64, 14, 3, "nickel")}${rect(396, 329, 133, 23, 11, "#231e19")}<path d="M264 331h88l-11 25h-66Z" fill="url(#nickel)"/><path d="M269 333h78l-7 15h-65Z" fill="#5d3018"/>${rect(299, 355, 18, 10, 3, "brass")}`)}
 <g transform="translate(109 365)"><circle r="36" fill="url(#brass)"/><circle r="29" fill="#fef3d8"/><path d="${t.major + t.minor}" stroke="#352114"/><text y="16" text-anchor="middle" font-size="9">bar</text><path id="dialNeedle" d="M0 2V-21" stroke="#ac3621" stroke-width="3"/><circle r="3.5"/></g>
 ${part(6, 581, 232, `${rect(567, 130, 30, 24, 4, "brass")}${rect(569, 246, 27, 14, 5, "#33261e")}${rect(608, 358, 14, 19, 4, "nickel")}<path d="M568 363Q534 364 542 404Q547 414 569 413" stroke="#9d9382" stroke-width="9" fill="none"/><path d="M562 351H626L643 342L638 435H566Z" fill="url(#nickel)" stroke="#514336"/><ellipse cx="600" cy="357" rx="34" ry="6" fill="#fff6df"/><path id="foam" d="M573 355q8-12 15-7q9-17 20-5q12-6 20 12" fill="#fff5dc"/>`)}
 ${part(7, 472, 447, `${rect(32, 435, 620, 31, 8, "paint")}${rect(41, 432, 603, 11, 3, "nickel")}${seq(43, (i) => rect(53 + i * 13.5, 434, 7, 5, 2, "#29251f"))}`)}
 <path d="M351 392Q390 384 374 407Q366 416 349 414" fill="none" stroke="#fff1cd" stroke-width="7"/><path d="M258 385H358Q356 430 328 432H287Q260 428 258 385Z" fill="#f9efd4" stroke="#918063"/><ellipse cx="308" cy="386" rx="49" ry="6" fill="#c7b79b"/><ellipse id="crema" cx="308" cy="386" rx="47" ry="5" fill="#b77029"/><path id="pour" d="M308 365V386" stroke="#b26527" stroke-width="4"/>
 ${[
   [50, 69],
   [548, 69],
   [49, 415],
   [545, 415],
   [188, 304],
   [483, 305],
 ]
   .map((a) => screw(...a))
   .join("")}</svg>`;
}
export function mountBrew({ $, html, tabs, active, photos, seq }) {
  tabs(
    "gallery",
    objects.map(
      ([n], i) => `<img src="${photos[16 + i]}" alt=""><span>${n}</span>`,
    ),
    (i) => {
      let [n, t, body, path, story, ref] = objects[i];
      $("objectPhoto").src = photos[16 + i];
      $("objectPhoto").alt = n;
      html("period", t);
      html("objectName", n);
      html("objectText", body);
      html("waterPath", path);
      html("objectStory", story);
      html("labelSource", "参考 · " + brewSources[ref][0] + "　/　见页末资料");
    },
    4,
  );
  html("espresso", drawing(seq));
  const nodes = [...$("espresso").querySelectorAll(".component")];
  tabs(
    "brewParts",
    parts.map(([name], i) => `${i + 1} ${name}`),
    (i) => {
      nodes.forEach((n) => {
        let on = +n.dataset.part === i;
        n.classList.toggle("on", on);
        n.setAttribute("aria-pressed", on);
      });
      html("brewName", parts[i][0]);
      html("brewText", parts[i][1]);
    },
    2,
  );
  for (let node of nodes) {
    node.onclick = () => $("brewParts").children[node.dataset.part].click();
    node.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        node.onclick();
      }
    };
  }
  let steam = false,
    progress = 0,
    playing = false,
    previous = 0,
    frameId = 0;
  function draw() {
    const t = progress;
    const paths = steam
      ? {
          inlet: t < 18,
          refill: t < 18,
          wandFlow: t >= 30 && t < 100,
          foam: t >= 50,
        }
      : {
          inlet: t < 88,
          feed: t < 88,
          outlet: t >= 14 && t < 88,
          pour: t >= 26 && t < 88,
          crema: t >= 26,
          drain: t >= 88 && t < 100,
        };
    for (const id of [
      "inlet",
      "feed",
      "refill",
      "outlet",
      "wandFlow",
      "drain",
      "pour",
      "crema",
      "foam",
    ]) {
      let el = $(id);
      el.style.opacity = paths[id] ? 1 : 0;
      el.style.strokeDashoffset = -t * 4;
    }
    $("dialNeedle").setAttribute(
      "transform",
      `rotate(${-120 + (steam ? 0 : Math.min(1, t / 26, (100 - t) / 12) * 180)})`,
    );
    $("shotTime").value = t;
    $("brewClock").textContent = Math.round(t) + "%";
    $("brewPlay").textContent = playing
      ? "Ⅱ 暂停"
      : t >= 100
        ? "↺ 重播"
        : t > 0
          ? "▶ 继续"
          : "▶ 演示";
    $("shotState").textContent = steam
      ? t < 18
        ? "水位不足时，先向蒸汽锅炉补水。"
        : t < 30
          ? "独立加热，锅炉上部储存蒸汽。"
          : t < 100
            ? "打开蒸汽阀，蒸汽通过喷嘴进入奶缸。"
            : "关闭蒸汽阀，奶泡留在奶缸中。"
      : t < 14
        ? "启动泵，水箱向冲煮锅炉供水。"
        : t < 26
          ? "热水经过分水网，湿润粉饼。"
          : t < 88
            ? "压力建立，咖啡液穿过粉碗流进杯中。"
            : t < 100
              ? "停泵，三通阀把残液排入滴水盘。"
              : "萃取完成。杯中是咖啡，盘中是排出的残液。";
  }
  function stop() {
    playing = false;
    cancelAnimationFrame(frameId);
  }
  function advance(now) {
    progress = Math.min(100, progress + (now - previous) / 120);
    previous = now;
    if (progress === 100) stop();
    draw();
    if (playing) frameId = requestAnimationFrame(advance);
  }
  tabs("branchMode", ["冲煮水路", "蒸汽奶路"], (i) => {
    stop();
    steam = !!i;
    progress = 0;
    $("brewParts").children[steam ? 5 : 2].click();
    draw();
  });
  $("brewPlay").onclick = () => {
    if (playing) stop();
    else {
      if (progress >= 100) progress = 0;
      playing = true;
      previous = performance.now();
      frameId = requestAnimationFrame(advance);
    }
    draw();
  };
  $("shotTime").oninput = () => {
    stop();
    progress = +$("shotTime").value;
    draw();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
      draw();
    }
  });
  html(
    "recipeControls",
    `<label>干粉量<input id="dose" type="range" min="12" max="22" value="18"><output></output></label><label>粉液比<input id="ratio" type="range" min="1" max="4" step=".1" value="2"><output></output></label><label>研磨度<input id="grind" type="range" min="0" max="4" value="2"><output></output></label>`,
  );
  function recipe() {
    const d = +$("dose").value,
      r = +$("ratio").value,
      g = +$("grind").value,
      y = Math.round(d * r * 10) / 10,
      sec = Math.round(4 + y / [0.85, 1.18, 1.55, 1.91, 2.38][g]);
    ["dose", "ratio", "grind"].forEach(
      (id, i) =>
        ($(id).nextElementSibling.textContent = [
          d + " g",
          "1 : " + r.toFixed(1),
          ["细", "偏细", "适中", "偏粗", "粗"][g],
        ][i]),
    );
    html(
      "recipeResult",
      `<div class="eyebrow">IN CUP　 /　 杯中重量</div><div class="yield">${y} <em>g</em></div><div class="yieldBar"><div style="width:${(y / 88) * 100}%"></div></div>${d} g × ${r.toFixed(1)}　·　示意用时 ${sec} 秒`,
    );
    html(
      "recipeTip",
      `${r < 1.8 ? "短萃：杯量小，浓度往往更高。" : r > 2.5 ? "长萃：通过粉层的水更多，浓度往往降低。" : "常见的浓缩比例范围，先尝尝酸甜与余味。"}${g < 2 ? "研磨偏细，流速较慢。" : g > 2 ? "研磨偏粗，流速较快。" : "切换粗细，对比时间变化。"}`,
    );
  }
  for (const o of $("recipeControls").querySelectorAll("input"))
    o.oninput = recipe;
  recipe();
}
