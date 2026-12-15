import land from "./land.js";

// WCR lists optimal elevations in three latitude bands. Keep the original
// steps: interpolating between them would suggest a precision we don't have.
const high = { label: "高海拔", metres: [1600, 1300, 1000] };
const mediumHigh = { label: "中、高海拔", metres: [1200, 900, 700] };
const bands = [
  { label: "0°–5°", sample: 3 },
  { label: "5.1°–15°", sample: 10 },
  { label: "15.1°–23°", sample: 20 },
];
const routes = [
  {
    name: "巴拿马瑰夏",
    slug: "geisha-panama",
    altitude: high,
    title: "从埃塞俄比亚到巴拿马",
    summary:
      "这支瑰夏从非洲的森林出发，途经坦桑尼亚和哥斯达黎加，最后在巴拿马成名。研究人员用编号 T2722 追踪它的来历。",
    stops: [
      {
        name: "埃塞俄比亚",
        lon: 35,
        lat: 7,
        offset: [8, -55],
        time: "20 世纪 30 年代",
        story:
          "研究人员在埃塞俄比亚的咖啡林中采集了这批材料。今天，有好几支遗传背景不同的咖啡都叫瑰夏。",
      },
      {
        name: "坦桑尼亚",
        lon: 37,
        lat: -4,
        offset: [-18, 54],
        time: "东非研究站",
        story:
          "这批咖啡被送到坦桑尼亚的利亚蒙古研究站。在去往中美洲之前，它先从赤道以北来到了赤道以南。",
      },
      {
        name: "哥斯达黎加",
        lon: -83.65,
        lat: 9.9,
        offset: [-11, -54],
        time: "1953 年",
        story:
          "中美洲的热带农业研究与教学中心（CATIE）收到这批材料，为它登记了种质编号 T2722。",
      },
      {
        name: "巴拿马",
        lon: -82.4,
        lat: 8.8,
        offset: [39, 50],
        time: "20 世纪 60 年代",
        story:
          "CATIE 把这支瑰夏推广到巴拿马。它的枝条容易折断，起初少有人种。几十年后，一场咖啡竞赛让它的细致花香出了名。",
      },
    ],
  },
  {
    name: "波旁",
    slug: "bourbon",
    altitude: high,
    title: "一座岛，给了品种一个名字",
    summary:
      "波旁从也门来到印度洋上的波旁岛，今天的留尼汪岛。过了一个多世纪，它又远渡重洋，进入巴西。",
    stops: [
      {
        name: "也门",
        lon: 44,
        lat: 15,
        offset: [-20, -52],
        time: "18 世纪初",
        story:
          "法国传教士把咖啡从也门带到印度洋的一座岛上。当时这座岛叫波旁岛，后来它的名字也留给了咖啡。",
      },
      {
        name: "留尼汪岛",
        lon: 55.5,
        lat: -21.1,
        offset: [-26, 51],
        time: "18 至 19 世纪",
        story:
          "波旁岛位于赤道以南。这个品种在岛上种植了一个多世纪，到 19 世纪中叶才开始大规模向外传播。",
      },
      {
        name: "巴西",
        lon: -46,
        lat: -22,
        offset: [-26, 51],
        time: "约 1860 年",
        story:
          "波旁传入巴西，随后向北扩散到南美洲和中美洲的其他产区。留尼汪岛和巴西的这两个示意点相距遥远，纬度却很接近。",
      },
    ],
  },
  {
    name: "SL28",
    slug: "sl28",
    altitude: mediumHigh,
    title: "从田间调查到选育站",
    summary:
      "坦桑尼亚北部的一批耐旱咖啡种子被带回肯尼亚。斯科特农业实验室从中选出一棵树，留下了 SL28 这个名字。",
    stops: [
      {
        name: "坦桑尼亚北部",
        lon: 36.7,
        lat: -3.4,
        offset: [-31, 55],
        time: "1931 年",
        story:
          "调查人员在今天的坦桑尼亚北部发现一些耐旱的咖啡树。他们收集种子，带回肯尼亚继续观察。",
      },
      {
        name: "肯尼亚",
        lon: 36.8,
        lat: -1.3,
        offset: [15, -55],
        time: "1935 年",
        story:
          "斯科特农业实验室从这批材料中选出一棵树，给它编号 SL28。两个地点都靠近赤道，试着切到瑰夏，比较它们的海拔分档。",
      },
    ],
  },
];

// Natural Earth equirectangular plate. Both the pins and the latitude ruler
// are positioned in the same plane, including when the mobile frame crops it.
const x0 = 60,
  y0 = 95,
  width = 860,
  height = 350,
  equator = 270;
const pctX = (x) => `${((x - x0) * 100) / width}%`;
const pctY = (y) => `${((y - y0) * 100) / height}%`;
const mapY = (lat) => equator - lat * 3;
const degrees = (lat) =>
  lat === 0 ? "赤道 0°" : `${lat > 0 ? "北纬" : "南纬"} ${Math.abs(lat)}°`;
const formatNumber = (value) => value.toLocaleString("en-US");

export function mountOrigins({ $, html, all, tabs, link }) {
  html(
    "originView",
    `
    <div class="originPicker">
      <div class="tabs" id="routes" role="group" aria-label="咖啡品种"></div>
      <span>点编号看迁徙故事，拖动橙色纬线比较海拔。</span>
    </div>
    <div class="mapLayout">
      <div class="mapSheet">
        <div class="originPlot">
          <div id="originPlane">
            <svg viewBox="${x0} ${y0} ${width} ${height}" aria-hidden="true">
              <defs><pattern id="originGrid" width="45" height="45" patternUnits="userSpaceOnUse"><path d="M0 45V0H45" stroke="#cbbfa6" stroke-width=".8" fill="none"/></pattern></defs>
              <rect width="1080" height="540" fill="url(#originGrid)"/>
              <path d="${land}" fill="#b7b996" fill-rule="evenodd" stroke="#738466" stroke-width=".7"/>
              <rect y="201" width="1080" height="138" fill="#b68440" opacity=".08"/>
              <rect id="latBand" width="1080" fill="#d28232" opacity=".22"/>
              <path d="M0 270H1080" stroke="#775837" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>
              <g id="routeLine"></g>
            </svg>
            <span class="equatorLabel">0°　赤道</span>
            <div id="latitudeLine" aria-hidden="true"><span id="latHandle"></span></div>
            <div id="mapPins" role="group" aria-label="地图上的迁徙站点"></div>
          </div>
        </div>
        <div id="stops" role="group" aria-label="按传播顺序选择地点"></div>
        <div class="latControl">
          <div class="latInfo"><label for="latitude">模拟农场纬度</label><output id="lat" for="latitude"></output><span id="latDistance"></span></div>
          <input type="range" id="latitude" min="-23" max="23" step="0.1" aria-controls="latBand latitudeLine altRead" aria-describedby="latGuide">
          <div class="latEnds" aria-hidden="true"><span>南纬 23°</span><span>赤道</span><span>北纬 23°</span></div>
        </div>
      </div>
      <article id="routeText" aria-live="polite" aria-atomic="true"></article>
      <article class="altitude">
        <div id="altRead" role="status"></div>
        <div class="altChart"><div class="bandTitle"><span>距赤道的纬度</span><span>海拔参考</span></div>
        <div id="altBands" role="group" aria-label="点击横条试选不同纬度"></div>
        <p id="latGuide">越靠近赤道，参考海拔通常越高。点横条试一试，只有跨过 5° 或 15°，海拔分档才会变。</p>
        <div id="altSource"></div></div>
      </article>
    </div>
    <small class="originCredit">路线示意迁徙顺序，地点取近似坐标。每度纬度约合 111 公里。海拔分档来自世界咖啡研究组织（WCR），仅供比较，不代表品质或种植下限。底图来自 Natural Earth。</small>`,
  );
  const slider = $("latitude"),
    line = $("latitudeLine"),
    plane = $("originPlane"),
    band = $("latBand");
  let route, selected, latitude, activeBand;
  function showStory(index) {
    selected = index;
    const place = route.stops[index];
    const stamp = place
      ? `0${index + 1} / 0${route.stops.length}　·　${place.time}`
      : "迁徙路线";
    html(
      "routeText",
      `<div class="eyebrow">${route.name}　/　${stamp}</div><h3>${place?.name ?? route.title}</h3><p>${place?.story ?? route.summary}</p>`,
    );
    for (const button of all("#origin [data-stop]")) {
      button.setAttribute(
        "aria-pressed",
        Number(button.dataset.stop) === index,
      );
    }
    for (const [j, dot] of all("#routeLine .originDot").entries())
      dot.classList.toggle("chosen", j === index);
  }
  function updateLatitude(value, index = null) {
    slider.value = value;
    latitude = Number(slider.value);
    if (selected !== index) showStory(index);
    const y = mapY(latitude),
      abs = Math.abs(latitude);
    line.style.top = pctY(y);
    band.setAttribute("y", Math.min(equator, y));
    band.setAttribute("height", Math.abs(equator - y));
    const name = degrees(latitude);
    $("lat").textContent = name;
    $("latDistance").textContent = abs
      ? `距赤道约 ${formatNumber(Math.round(abs * 111))} 公里`
      : "位于赤道";
    plane.classList.toggle("south", latitude < 0);
    slider.style.setProperty("--latitude", `${((latitude + 23) / 46) * 100}%`);
    $("latHandle").textContent =
      latitude === 0 ? "0°" : `${abs}° ${latitude > 0 ? "N" : "S"}`;
    slider.setAttribute("aria-valuetext", name);
    const tier = abs <= 5 ? 0 : abs <= 15 ? 1 : 2;
    if (tier === activeBand) return;
    activeBand = tier;
    const threshold = formatNumber(route.altitude.metres[tier]);
    html(
      "altRead",
      `<div>${route.name} · ${route.altitude.label}</div><div><span>参考海拔</span>高于 <b>${threshold}</b> 米</div>`,
    );
    all("#altBands button").forEach((button, i) =>
      button.setAttribute("aria-pressed", i === tier),
    );
  }
  function selectStop(index) {
    updateLatitude(route.stops[index].lat, index);
  }
  function drawRoute() {
    const coords = route.stops.map((p) => [(p.lon + 180) * 3, mapY(p.lat)]);
    const arcs = coords.slice(1).map(([x, y], j) => {
      const [a, b] = coords[j];
      if (Math.hypot(x - a, y - b) < 42)
        return `<path d="M${a} ${b}L${x} ${y}"/>`;
      const peak = Math.min(y, b) - Math.min(130, Math.abs(x - a) * 0.3 + 12);
      return `<path d="M${a} ${b} Q${(a + x) / 2 + 12} ${peak} ${x} ${y}"/>`;
    });
    const pins = [],
      names = [],
      leaders = [];
    route.stops.forEach((p, i) => {
      const [x, y] = coords[i],
        [dx, dy] = p.offset;
      const label = `第 ${i + 1} 站，${p.name}，${degrees(p.lat)}`;
      leaders.push(
        `<path d="M${x} ${y}l${dx} ${dy}" stroke="#4b4636" vector-effect="non-scaling-stroke"/><circle class="originDot" cx="${x}" cy="${y}" r="4"/>`,
      );
      pins.push(
        `<button data-stop="${i}" aria-label="${label}" title="${p.name} · ${degrees(p.lat)}" style="left:${pctX(x + dx)};top:${pctY(y + dy)}"><b>${i + 1}</b></button>`,
      );
      names.push(`<button data-stop="${i}"><b>${i + 1}</b>${p.name}</button>`);
    });
    html(
      "routeLine",
      `<g class="routeArcs">${arcs.join("")}</g>${leaders.join("")}`,
    );
    html("mapPins", pins.join(""));
    html("stops", names.join(""));
    for (const button of all("#origin [data-stop]"))
      button.onclick = () => selectStop(+button.dataset.stop);
  }
  function drawBands() {
    html(
      "altBands",
      bands
        .map(({ label, sample }, i) => {
          const value = route.altitude.metres[i];
          return `<button data-sample="${sample}" aria-label="距赤道 ${label}，高于 ${formatNumber(value)} 米，试选 ${sample}°"><span>${label}</span><i style="--amount:${(value / 1600) * 100}%"></i><span>高于 ${formatNumber(value)} 米</span></button>`;
        })
        .join(""),
    );
    for (const button of all("#altBands button"))
      button.onclick = () =>
        updateLatitude((latitude < 0 ? -1 : 1) * Number(button.dataset.sample));
    html(
      "altSource",
      link(
        "WCR · " + route.name + " 品种档案",
        "https://varieties.worldcoffeeresearch.org/varieties/" + route.slug,
      ),
    );
  }
  // Preserve the latitude between varieties for a controlled comparison. A
  // historical stop only stays selected while the ruler is at that stop.
  tabs(
    "routes",
    routes.map((r) => r.name),
    (i) => {
      if (route === routes[i]) {
        if (selected !== null) showStory(null);
        return;
      }
      route = routes[i];
      selected = undefined;
      activeBand = undefined;
      drawRoute();
      drawBands();
      updateLatitude(latitude ?? 3);
    },
  );
  slider.oninput = () => updateLatitude(slider.value);
  let drag;
  line.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return;
    line.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      start: e.clientY,
      lat: latitude,
      units: height / plane.getBoundingClientRect().height / 3,
    };
  };
  line.onpointermove = (e) => {
    if (e.pointerId !== drag?.id) return;
    const offset = e.clientY - drag.start;
    if (Math.abs(offset) < 1 && !drag.moved) return;
    drag.moved = true;
    updateLatitude(Math.round((drag.lat - offset * drag.units) * 10) / 10);
  };
  line.onpointerup =
    line.onpointercancel =
    line.onlostpointercapture =
      (e) => {
        if (e.pointerId === drag?.id) drag = null;
      };
}
