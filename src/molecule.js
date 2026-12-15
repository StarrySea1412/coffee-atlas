import molecules from "./molecules.json";
import { Vector3, Quaternion, Euler } from "three";
const palette = {
  C: ["碳", "#9b9b90", "#343e39", "#121b18", 0.38],
  H: ["氢", "#fffefa", "#f0e9d7", "#b4aa93", 0.24],
  O: ["氧", "#ffb7a1", "#c4452a", "#752211", 0.365],
  N: ["氮", "#b9e6f4", "#33749f", "#173859", 0.38],
};
const notes = [
  "找找一大一小两个环。六元环来自葡萄糖，五元环来自果糖，中间由一个氧原子连接。",
  "看蓝色的氮和两个红色的氧：氮在氨基里，两个氧在羧基里。这里展示的是丙氨酸的中性结构。",
  "试着把六个红色氧原子两两配对，就能找到三个羧基。剩下的一个氧属于羟基。",
  "沿着中间的酯键看向两侧：一端是咖啡酸部分，另一端是奎宁酸部分。这里展示绿原酸家族中的一种。",
  "亚油酸是咖啡油脂中的一种脂肪酸组分。沿着长长的碳链找两处双键，看看链条如何弯折。",
  "两个相连的环里有四个蓝色的氮原子，环外还伸出三个甲基。点下方的氮，看看它们分布在哪里。",
  "两个氢原子围绕一个氧原子，形成弯曲的夹角，而不是排成直线。",
  "以葫芦巴碱为例：环上的氮带正电，羧酸根带负电。图中的正负号标出一组形式电荷。",
];
export function makeViewer($) {
  const svg = $("ballstick"),
    ns = svg.namespaceURI,
    spin = $("spinMol");
  const defs = Object.entries(palette)
    .map(
      ([e, [, a, b, c]]) =>
        `<radialGradient id="mol-${e}" cx="34%" cy="27%" r="76%"><stop stop-color="${a}"/><stop offset=".56" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`,
    )
    .join("");
  svg.innerHTML = `<defs>${defs}</defs><g id="molScene"></g>`;
  let model,
    points,
    focus = "",
    rot = new Quaternion(),
    running = false,
    raf = 0,
    drag,
    last = 0;
  function draw() {
    const ps = points.map((p) => p.clone().applyQuaternion(rot));
    const bounds = ["x", "y"].map((key) => {
      let a = Math.min(...ps.map((p) => p[key])),
        b = Math.max(...ps.map((p) => p[key]));
      return [(a + b) / 2, b - a];
    });
    let scale = Math.min(
      99,
      435 / (bounds[0][1] + 1),
      278 / (bounds[1][1] + 1),
    );
    const atoms = ps.map(({ x, y, z }, i) => {
      let e = model.atoms[i][0];
      return {
        x: (x - bounds[0][0]) * scale,
        y: (y - bounds[1][0]) * scale,
        z: z * scale,
        r: palette[e][4] * scale,
        e,
      };
    });
    const shapes = [];
    for (const [a, b, n] of model.bonds) {
      let p = atoms[a],
        q = atoms[b],
        dx = q.x - p.x,
        dy = q.y - p.y,
        len = Math.hypot(dx, dy) || 1;
      for (let j = 0; j < n; j++) {
        let offset = (j - (n - 1) / 2) * scale * 0.185,
          ox = (dy / len) * offset,
          oy = (-dx / len) * offset;
        for (let k = 0; k < 2; k++) {
          let start = k === 0 ? p : q;
          const trim =
            Math.min(
              0.5,
              (Math.sqrt(Math.max(0, start.r ** 2 - offset ** 2)) * 0.92) / len,
            ) * (k === 0 ? 1 : -1);
          let w = scale * (n === 1 ? 0.16 : 0.105);
          shapes.push([
            Math.min(start.z - 0.01, (start.z * 3 + (k === 0 ? q : p).z) / 4),
            `<path d="M${start.x + ox + dx * trim} ${start.y + oy + dy * trim} L${p.x + dx * 0.5 + ox} ${p.y + dy * 0.5 + oy}" stroke="#9e9988" stroke-width="${w}" stroke-linecap="round" opacity="${focus ? 0.46 : 1}"/>`,
          ]);
        }
      }
    }
    atoms.forEach(({ x, y, z, r, e }, i) => {
      let charge = model.charges[i];
      let text =
        (focus === e ? e : "") + (charge ? (charge === 1 ? "+" : "−") : "");
      shapes.push([
        z,
        `<g data-atom="${e}" opacity="${focus && focus !== e ? 0.2 : 1}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#mol-${e})" stroke="${palette[e][3]}" stroke-width=".65"/>${text ? `<text x="${x}" y="${y}" font-size="${Math.max(9, r)}" text-anchor="middle" dominant-baseline="central" fill="${e === "H" ? "#46382a" : "white"}" font-weight="bold">${text}</text>` : ""}</g>`,
      ]);
    });
    $("molScene").innerHTML = shapes
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1])
      .join("");
  }
  function turn(dx, dy) {
    rot
      .premultiply(new Quaternion().setFromEuler(new Euler(dy, dx, 0)))
      .normalize();
    draw();
  }
  function frame(t) {
    if (!running) return;
    if (t - last >= 33) {
      turn(Math.min(t - last, 65) * 0.00055, 0);
      last = t;
    }
    raf = requestAnimationFrame(frame);
  }
  function animate(v) {
    running = v;
    spin.textContent = v ? "暂停旋转" : "自动旋转";
    spin.setAttribute("aria-pressed", v);
    cancelAnimationFrame(raf);
    if (v) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function highlight(e) {
    focus = e;
    for (let b of $("elements").children)
      b.setAttribute("aria-pressed", b.dataset.e === e);
    draw();
  }
  function reset() {
    animate(false);
    rot.identity();
    if (model.cid === 962)
      rot.setFromUnitVectors(
        points[1]
          .clone()
          .sub(points[0])
          .cross(points[2].clone().sub(points[0]))
          .normalize(),
        new Vector3(0, 0, 1),
      );
    highlight("");
  }
  $("centerMol").onclick = reset;
  spin.onclick = () => animate(!running);
  svg.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    animate(false);
    drag = [e.clientX, e.clientY, e.pointerId];
    svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove = (e) => {
    if (!drag || drag[2] !== e.pointerId) return;
    turn((e.clientX - drag[0]) * 0.014, (drag[1] - e.clientY) * 0.014);
    drag = [e.clientX, e.clientY, e.pointerId];
  };
  svg.onpointerup =
    svg.onpointercancel =
    svg.onlostpointercapture =
      () => (drag = null);
  svg.onkeydown = (e) => {
    const delta = {
      ArrowLeft: [-0.18, 0],
      ArrowRight: [0.18, 0],
      ArrowUp: [0, 0.18],
      ArrowDown: [0, -0.18],
    }[e.key];
    if (delta) {
      e.preventDefault();
      animate(false);
      turn(...delta);
    }
  };
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) animate(false);
  }).observe(svg);
  return (i, category) => {
    model = molecules[i];
    points = model.atoms.map(([, x, y, z]) => new Vector3(x, -y, z));
    const counts = {};
    for (const [e] of model.atoms) counts[e] = (counts[e] || 0) + 1;
    $("elements").innerHTML = Object.keys(palette)
      .filter((e) => counts[e])
      .map(
        (e) =>
          `<button data-e="${e}" title="高亮${palette[e][0]}原子"><i style="background:linear-gradient(135deg,${palette[e][1]},${palette[e][2]} 65%,${palette[e][3]})"></i>${e} ${palette[e][0]} ×${counts[e]}</button>`,
      )
      .join("");
    for (let b of $("elements").children)
      b.onclick = () => highlight(focus === b.dataset.e ? "" : b.dataset.e);
    $("molTag").textContent = `${category}　/　分子示例`;
    $("substance").innerHTML =
      `${model.name} <span>${model.formula.replace(/\d+/g, "<sub>$&</sub>")}</span>`;
    $("shapeInfo").textContent = notes[i];
    $("molLink").innerHTML =
      `<a class="originLink" href="https://pubchem.ncbi.nlm.nih.gov/compound/${model.cid}" target="_blank" rel="noopener noreferrer">PubChem · CID ${model.cid} ↗</a><br>球棍图展示一种计算构象，不是显微照片。各模型独立缩放，颜色用于区分元素。`;
    svg.setAttribute(
      "aria-label",
      `${model.name}，${model.formula} 三维球棍模型，可用方向键旋转`,
    );
    reset();
  };
}
