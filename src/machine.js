import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { roundedPlan, radialTicks } from "../anatomy/kit/iso-kit.mjs";
export const ticks = (r, n = 60) =>
  radialTicks(0, 0, r, n, 5, 0, [r * 0.05, r * 0.12], {
    scale: 1 / Math.sqrt(1.6),
    origin: [0, 0],
    azimuth: 90,
    elevation: 90,
  });
const pi = Math.PI,
  tau = 2 * pi,
  V = (...a) => new T.Vector3(...a),
  sin = Math.sin,
  cos = Math.cos;
export function machine(el, S, select) {
  const R = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  R.setPixelRatio(Math.min(2, devicePixelRatio));
  el.prepend(R.domElement);
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 100),
    pm = new T.PMREMGenerator(R);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.84;
  scene.add(new T.HemisphereLight(0xfff9ec, 0xd2b995, 1.15));
  const light = new T.DirectionalLight(0xfff4de, 2.2);
  light.position.set(-5, 9, 4);
  scene.add(light);
  const material = (color, metalness = 0.42, roughness = 0.34) =>
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      side: T.DoubleSide,
    });
  const green = material(0x214c42),
    edge = material(0x132d29),
    gold = material(0xc7863d, 0.77, 0.3),
    brass = material(0xffc574, 0.76, 0.26),
    iron = material(0x272728, 0.6),
    steel = material(0xa6a39a, 0.84),
    black = material(0x100f0e),
    wood = material(0x833816, 0.08),
    cream = material(0xffedcc, 0.1),
    red = material(0xb33114, 0.15),
    hot = material(0xe75113, 0.1);
  function group(p, x = 0, y = 0, z = 0) {
    let g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  }
  const offsets = [
    [0, 1.9, 0.6],
    [0, 0.15, 0],
    [0, 0, -2.6],
    [0, -0.65, 0],
    [-0.55, 1.35, -1.2],
    [0, 0.2, 2.2],
    [2.35, 0, -1.45],
    [0, 0, 2.3],
    [0, 0.15, 0],
  ];
  const parts = offsets.map((a, i) => {
    let g = group(scene);
    g.userData.id = i;
    return g;
  });
  let [feed, drum, motor, heat, duct, face, trap, cool, body] = parts;
  const geom = new Map();
  function mesh(p, geo, m, x, y, z) {
    let o = new T.Mesh(geo, m);
    p.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function cyl(
    p,
    m,
    x,
    y,
    z,
    r,
    h,
    axis = "y",
    bottom = r,
    open = false,
    n = 64,
  ) {
    let key = [r, bottom, h, n, open].join();
    if (!geom.has(key))
      geom.set(key, new T.CylinderGeometry(r, bottom, h, n, 1, open));
    let o = mesh(p, geom.get(key), m, x, y, z);
    if (axis === "z") o.rotation.x = pi / 2;
    if (axis === "x") o.rotation.z = -pi / 2;
    return o;
  }
  function box(p, m, x, y, z, w, h, d, r = 0.02) {
    let plan = roundedPlan(
      { x: -w / 2, y: -d / 2, w, d, r: Math.min(r, w / 2, d / 2) },
      4,
    );
    let b = Math.min(0.012, h / 5, w / 6, d / 6);
    let geo = new T.ExtrudeGeometry(
      new T.Shape(plan.map((a) => new T.Vector2(...a))),
      { depth: h - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 2 },
    );
    geo.rotateX(-pi / 2);
    geo.center();
    return mesh(p, geo, m, x, y, z);
  }
  function ring(p, m, x, y, z, r, a = 0.035, axis = "y") {
    let o = mesh(p, new T.TorusGeometry(r, a, 10, 72), m, x, y, z);
    if (axis === "y") o.rotation.x = pi / 2;
    if (axis === "x") o.rotation.y = pi / 2;
    return o;
  }
  function pipe(p, m, pts, r) {
    let path = new T.CatmullRomCurve3(pts.map((t) => V(...t)));
    mesh(p, new T.TubeGeometry(path, 64, r, 16, false), m, 0, 0, 0);
    return path;
  }
  function bolts(p, x, y, z, r, n, s = 0.04) {
    for (let i = 0; i < n; i++) {
      let a = (i * tau) / n;
      let X = x + r * cos(a),
        Y = y + r * sin(a);
      cyl(p, iron, X, Y, z, s * 1.33, 0.025, "z", s * 1.33, false, 12);
      cyl(p, brass, X, Y, z + 0.02, s, 0.043, "z", s, false, 6);
    }
  }
  function print(
    p,
    x,
    y,
    z,
    w,
    h,
    label,
    bg = "#163d34",
    fg = "#f9d394",
    gauge = false,
  ) {
    let c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    let a = c.getContext("2d");
    a.fillStyle = bg;
    a.fillRect(0, 0, c.width, c.height);
    a.fillStyle = a.strokeStyle = fg;
    a.textAlign = "center";
    a.font = "bold 54px Georgia";
    if (gauge) {
      a.translate(256, 256);
      let q = ticks(221);
      a.lineWidth = 5;
      a.stroke(new Path2D(q.minor));
      a.lineWidth = 10;
      a.stroke(new Path2D(q.major));
      a.fillText("°C", 0, 120);
      a.fillText("150", 0, -100);
    } else {
      a.strokeRect(8, 8, 496, c.height - 16);
      a.fillText(label, 256, c.height * 0.5 + 18);
    }
    let map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    return mesh(
      p,
      gauge ? new T.CircleGeometry(w / 2, 64) : new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
      x,
      y,
      z,
    );
  }
  // Footed chassis and burner bank
  for (let x of [-1.12, 1.12])
    for (let z of [-1.48, 1.08]) {
      cyl(heat, black, x, 0.14, z, 0.19, 0.25);
      ring(heat, gold, x, 0.2, z, 0.19, 0.022);
    }
  box(heat, edge, 0, 0.36, -0.2, 2.94, 0.26, 3.24, 0.16);
  box(heat, gold, 0, 0.505, -0.2, 2.87, 0.04, 3.18, 0.14);
  box(heat, green, 0, 0.85, -0.2, 2.74, 0.65, 3.04, 0.12);
  for (let x of [-0.9, -0.45, 0, 0.45, 0.9])
    cyl(heat, hot, x, 1.24, -0.2, 0.073, 2.6, "z");
  for (let i = 0; i < 18; i++)
    box(heat, black, 1.385, 0.84, -1.4 + i * 0.14, 0.018, 0.34, 0.054);
  const fire = group(heat);
  for (let i = 0; i < 36; i++)
    cyl(
      fire,
      hot,
      ((i % 6) - 2.5) * 0.32,
      1.33,
      Math.floor(i / 6) * 0.42 - 1.35,
      0.005,
      0.25,
      "y",
      0.094,
      false,
      8,
    );
  // Jacket with bands, access panel and fasteners
  const Y = 2.78;
  const halves = [-1, 1].map((sign) => {
    let side = group(body);
    let a = sign === 1 ? 0 : Math.PI;
    function shell(m, r, z, h) {
      let geo = new T.CylinderGeometry(r, r, h, 48, 1, true, a, pi);
      geo.rotateX(pi / 2);
      mesh(side, geo, m, 0, Y, z);
    }
    shell(green, 1.59, -0.24, 3.08);
    shell(iron, 1.56, -0.24, 3.08);
    for (let z of [-1.76, -1.57, 0.97, 1.26]) {
      shell(z === 0.97 || z === -1.57 ? gold : edge, 1.617, z, 0.095);
      shell(brass, 1.626, z + 0.047, 0.035);
    }
    box(side, green, sign * 1.29, 1.66, -0.24, 0.18, 1.08, 2.85);
    return side;
  });
  let plate = group(halves[1], 1.607, Y, -0.3);
  plate.rotation.y = pi / 2;
  box(plate, gold, 0, 0, 0, 1.46, 0.62, 0.055);
  print(plate, 0, 0, 0.052, 1.39, 0.55, "R O A S T   /   0 1");
  for (let x of [-0.63, 0.63])
    for (let y of [-0.19, 0.19])
      cyl(plate, brass, x, y, 0.05, 0.028, 0.025, "z");
  const wheel = group(drum, 0, Y, -0.23);
  // The jacket and the two concentric drum walls are lifted away in section view.
  const liners = [1.409, 1.455].map((r, i) =>
    cyl(wheel, i ? iron : steel, 0, 0, 0, r, 2.82, "z", r, true),
  );
  cyl(wheel, steel, 0, 0, -1.42, 1.38, 0.08, "z");
  cyl(wheel, iron, 0, 0, 0, 0.12, 3.25, "z");
  for (let z of [-1.39, 1.37]) ring(wheel, steel, 0, 0, z, 1.34, 0.065, "z");
  for (let i = 0; i < 10; i++) {
    let g = group(wheel);
    g.rotation.z = (i * tau) / 10;
    box(g, i % 2 ? steel : gold, 0, 1.24, 0, 0.05, 0.28, 2.77).rotation.y =
      0.11;
  }
  let beans = group(drum, 0, Y, -0.23),
    beanMat = material(0x71391d, 0);
  for (let i = 0; i < 100; i++) {
    let b = cyl(beans, beanMat, 0, 0, 0, 0.061, 0.118, "z", 0.061, false, 8);
    b.scale.y = 0.68;
    b.rotation.z = i;
  }
  cyl(motor, edge, 0, Y, -1.86, 1.57, 0.14, "z");
  cyl(motor, steel, 0, Y, -2.13, 0.34, 0.55, "z");
  cyl(motor, green, 0, Y, -2.68, 0.71, 0.96, "z");
  for (let i = 0; i < 9; i++)
    ring(motor, iron, 0, Y, -2.25 - i * 0.105, 0.7, 0.04, "z");
  box(motor, edge, 0, 1.12, -2.63, 1, 1.95, 0.8);
  // Cast faceplate with sampling port, bearing, thermometer and door
  cyl(face, iron, 0, Y, 1.4, 1.64, 0.16, "z");
  cyl(face, green, 0, Y, 1.497, 1.52, 0.054, "z");
  for (let r of [1.6, 1.46, 1.27])
    ring(face, r === 1.27 ? gold : brass, 0, Y, 1.54, r, 0.031, "z");
  bolts(face, 0, Y, 1.54, 1.37, 24, 0.046);
  for (let [r, z, m] of [
    [0.41, 1.57, gold],
    [0.32, 1.66, iron],
    [0.24, 1.75, brass],
    [0.15, 1.83, steel],
  ])
    cyl(face, m, 0, Y, z, r, 0.12, "z");
  bolts(face, 0, Y, 1.65, 0.35, 8, 0.026);
  cyl(face, gold, -0.81, Y, 1.62, 0.34, 0.2, "z");
  cyl(face, black, -0.81, Y, 1.73, 0.264, 0.03, "z");
  ring(face, brass, -0.81, Y, 1.76, 0.272, 0.022, "z");
  let view = group(face, -0.81, Y, 1.75);
  for (let i = 0; i < 16; i++)
    cyl(
      view,
      beanMat,
      (0.18 * sin(i * 7) * i) / 16,
      (0.18 * cos(i * 7) * i) / 16,
      0,
      0.046,
      0.03,
      "z",
      0.046,
      false,
      9,
    );
  cyl(face, gold, 0.8, Y, 1.65, 0.2, 0.23, "z");
  cyl(face, steel, 0.8, Y, 1.93, 0.064, 0.5, "z");
  cyl(face, wood, 0.8, Y, 2.36, 0.122, 0.54, "z", 0.09);
  ring(face, brass, 0.8, Y, 2.59, 0.121, 0.02, "z");
  const meter = group(face, 0.64, 3.54, 1.67);
  cyl(meter, iron, 0, 0, 0, 0.36, 0.28, "z");
  ring(meter, brass, 0, 0, 0.15, 0.342, 0.044, "z");
  print(meter, 0, 0, 0.16, 0.62, 0.62, "", "#fff4da", "#261d14", true);
  let needle = group(meter, 0, 0, 0.175);
  box(needle, red, 0, 0.108, 0, 0.016, 0.25, 0.01);
  cyl(meter, black, 0, 0, 0.2, 0.032, 0.021, "z");
  cyl(face, steel, 0.64, 3.54, 1.19, 0.032, 0.72, "z");
  const door = group(face, 0, 2.28, 1.62);
  box(door, edge, 0, -0.31, 0, 1.41, 0.61, 0.17, 0.07);
  box(door, gold, 0, -0.31, 0.1, 1.19, 0.43, 0.05);
  print(door, 0, -0.31, 0.149, 1.13, 0.4, "Nº  0 1   •   1 2 KG");
  cyl(door, steel, 0, 0, 0.1, 0.06, 1.55, "x");
  box(face, steel, 0, 1.51, 1.89, 1.53, 0.074, 1.04).rotation.x = 0.44;
  for (let x of [-0.74, 0.74])
    box(face, gold, x, 1.64, 1.9, 0.04, 0.25, 1.02).rotation.x = 0.44;
  // Brass feed funnel and butterfly gate
  pipe(
    feed,
    gold,
    [
      [0, 3.73, 1.54],
      [0, 3.78, 1.77],
      [0, 4.18, 1.77],
      [0, 4.62, 1.44],
      [0, 4.98, 1.44],
    ],
    0.205,
  );
  cyl(feed, edge, 0, 4.9, 1.44, 0.3, 0.21);
  cyl(feed, gold, 0, 5.52, 1.44, 1.16, 1.06, "y", 0.235, true);
  cyl(feed, gold, 0, 6.18, 1.44, 1.16, 0.27, "y", 1.16, true);
  for (let [r, y] of [
    [1.16, 6.32],
    [1.16, 6.06],
    [0.29, 5.03],
    [0.29, 4.79],
  ])
    ring(feed, brass, 0, y, 1.44, r, 0.04);
  cyl(feed, iron, 0.49, 4.89, 1.44, 0.038, 0.88, "x");
  cyl(feed, wood, 1.01, 4.89, 1.44, 0.081, 0.47, "x");
  cyl(feed, black, 0, 5.06, 1.44, 0.285, 0.02);
  // Chaff cyclone, fan, takeoff and exhaust
  const X = 2.34,
    Z = -2.26;
  let exhaust = pipe(
    duct,
    iron,
    [
      [0, 4.32, -1.03],
      [0, 4.88, -1.03],
      [0.25, 5.22, -1.03],
      [0.87, 5.26, -1.03],
      [1.95, 5.26, -1.03],
      [X, 5.26, -1.2],
      [X, 5.26, -1.71],
    ],
    0.209,
  );
  for (let y of [4.39, 4.71]) ring(duct, gold, 0, y, -1.03, 0.22, 0.046);
  for (let x of [0.75, 0.9, 1.74, 1.89])
    ring(duct, gold, x, 5.26, -1.03, 0.216, 0.027, "x");
  ring(duct, brass, X, 5.26, -1.65, 0.23, 0.043, "z");
  cyl(trap, green, X, 4.81, Z, 0.637, 1.48);
  cyl(trap, gold, X, 3.26, Z, 0.637, 1.62, "y", 0.155);
  cyl(trap, iron, X, 2.25, Z, 0.155, 0.44);
  cyl(trap, edge, X, 1.08, Z, 0.52, 1.91);
  cyl(trap, iron, X, 5.94, Z, 0.265, 0.8);
  for (let [r, y] of [
    [0.64, 5.55],
    [0.64, 5.43],
    [0.64, 4.09],
    [0.53, 2.04],
    [0.53, 1.91],
    [0.53, 0.17],
    [0.27, 6.34],
    [0.27, 6.2],
  ])
    ring(trap, brass, X, y, Z, r, 0.032);
  for (let d of [-1, 1]) cyl(trap, iron, X + d * 0.612, 2.06, Z, 0.048, 4.09);
  cyl(trap, iron, X, 4.55, Z + 0.61, 0.37, 0.21, "z");
  ring(trap, gold, X, 4.55, Z + 0.732, 0.36, 0.025, "z");
  let fan = group(trap, X, 4.55, Z + 0.744);
  for (let i = 0; i < 7; i++) {
    let g = group(fan);
    g.rotation.z = (i * tau) / 7;
    box(g, steel, 0, 0.175, 0, 0.081, 0.263, 0.02);
  }
  cyl(fan, gold, 0, 0, 0.03, 0.086, 0.046, "z");
  // Perforated cooling bed and planetary rake
  const C = 3.39;
  cyl(cool, edge, 0, 0.32, C, 1.37, 0.46);
  cyl(cool, green, 0, 0.68, C, 1.59, 0.58);
  cyl(cool, steel, 0, 0.98, C, 1.57, 0.06);
  cyl(cool, gold, 0, 1.11, C, 1.59, 0.3, "y", 1.59, true);
  for (let y of [0.39, 0.52, 0.96, 1.26])
    ring(cool, brass, 0, y, C, 1.587, 0.035);
  for (let i = 0; i < 38; i++) {
    let a = (i * tau) / 38;
    let g = group(cool, 0, 0.72, C);
    g.rotation.y = a;
    box(g, black, 0, 0, 1.592, 0.065, 0.24, 0.01);
  }
  let holes = new T.InstancedMesh(new T.CircleGeometry(0.025, 7), black, 650),
    D = new T.Object3D();
  cool.add(holes);
  for (let i = 0; i < 650; i++) {
    let a = i * 2.4,
      r = 1.54 * Math.sqrt(i / 650);
    D.position.set(r * cos(a), 1.012, C + r * sin(a));
    D.rotation.x = -pi / 2;
    D.updateMatrix();
    holes.setMatrixAt(i, D.matrix);
  }
  const rake = group(cool, 0, 1.235, C);
  cyl(rake, iron, 0, 0, 0, 0.193, 0.42);
  cyl(rake, brass, 0, 0.23, 0, 0.158, 0.068);
  for (let i = 0; i < 3; i++) {
    let g = group(rake);
    g.rotation.y = (i * tau) / 3;
    cyl(g, brass, 0.82, 0.04, 0, 0.05, 1.33, "x");
    for (let x of [0.52, 1.2]) {
      box(g, iron, x, -0.073, 0, 0.064, 0.24, 0.076);
      box(g, steel, x, -0.159, 0, 0.56, 0.11, 0.04).rotation.y = 0.24;
    }
  }
  cyl(cool, edge, 1.47, 0.39, C, 0.31, 0.63, "x");
  ring(cool, gold, 1.78, 0.39, C, 0.3, 0.024, "x");
  const blower = group(cool, 1.8, 0.39, C);
  for (let i = 0; i < 6; i++) {
    let g = group(blower);
    g.rotation.x = (i * tau) / 6;
    box(g, steel, 0, 0.14, 0, 0.025, 0.23, 0.08);
  }
  // Contact shadows and flow markers
  let canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  let ctx = canvas.getContext("2d"),
    grad = ctx.createRadialGradient(128, 128, 15, 128, 128, 128);
  grad.addColorStop(0, "#2c1d11bc");
  grad.addColorStop(0.64, "#412a1545");
  grad.addColorStop(1, "#513d2400");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let [g, x, z, w, l] of [
    [heat, 0, -0.23, 6, 7],
    [cool, 0, C, 5, 5],
    [trap, X, Z, 2.5, 2.5],
  ])
    mesh(
      g,
      new T.PlaneGeometry(w, l),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(canvas),
        transparent: true,
        depthWrite: false,
      }),
      x,
      0,
      z,
    ).rotation.x = -pi / 2;
  const flow = group(scene),
    air = new T.CatmullRomCurve3([
      V(0.9, 1.4, 1),
      V(1.13, 2.5, 0.5),
      V(0.82, 3.5, -0.8),
      V(0, 4.3, -1.03),
      ...exhaust.points,
      V(X, 4.6, Z),
      V(X, 6.7, Z),
    ]);
  for (let i = 0; i < 44; i++)
    mesh(
      flow,
      new T.SphereGeometry(0.062, 8, 6),
      new T.MeshBasicMaterial({
        color: 0xff8b27,
        depthTest: false,
        transparent: true,
        opacity: 0.85,
      }),
      0,
      0,
      0,
    ).renderOrder = 5;
  let yaw = 0.79,
    pitch = 0.39,
    zoom = 1,
    sep = 0,
    angle = 0,
    phase = 0,
    selected = -1;
  const canvas3 = R.domElement;
  canvas3.setAttribute(
    "aria-label",
    "可旋转的滚筒式咖啡烘焙机，文字版部件说明见第三章",
  );
  const vapour = group(scene);
  for (let i = 0; i < 12; i++) {
    let m = new T.SpriteMaterial({
      map: new T.CanvasTexture(canvas),
      opacity: 0.13,
      transparent: true,
      depthWrite: false,
    });
    vapour.add(new T.Sprite(m));
  }
  function resize() {
    R.setSize(el.clientWidth, el.clientHeight);
  }
  new ResizeObserver(resize).observe(el);
  resize();
  let pointer,
    ray = new T.Raycaster();
  canvas3.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) {
      pointer = null;
      return;
    }
    pointer = [e.clientX, e.clientY, yaw, pitch, e.pointerId];
    canvas3.setPointerCapture(e.pointerId);
  };
  canvas3.onpointermove = (e) => {
    if (!pointer || pointer[4] !== e.pointerId) return;
    if (
      e.pointerType === "touch" &&
      Math.abs(e.clientY - pointer[1]) > Math.abs(e.clientX - pointer[0])
    )
      return;
    yaw = pointer[2] - (e.clientX - pointer[0]) * 0.009;
    pitch = T.MathUtils.clamp(
      pointer[3] + (e.clientY - pointer[1]) * 0.008,
      -0.1,
      1.38,
    );
  };
  canvas3.onlostpointercapture = canvas3.onpointercancel = () =>
    (pointer = null);
  canvas3.onpointerup = (e) => {
    if (
      pointer &&
      pointer[4] === e.pointerId &&
      Math.hypot(e.clientX - pointer[0], e.clientY - pointer[1]) < 5
    ) {
      let r = canvas3.getBoundingClientRect();
      ray.setFromCamera(
        {
          x: ((e.clientX - r.left) / r.width) * 2 - 1,
          y: 1 - ((e.clientY - r.top) / r.height) * 2,
        },
        cam,
      );
      let hit = ray
        .intersectObjects(
          parts.filter((g) => g.visible),
          true,
        )
        .find(({ object }) => {
          if (object.material.transparent) return false;
          for (let o = object; o; o = o.parent) if (!o.visible) return false;
          return true;
        });
      if (hit) {
        let g = hit.object;
        while (g.parent !== scene) g = g.parent;
        select(g.userData.id);
      }
    }
    pointer = null;
  };
  function scale(f) {
    zoom = T.MathUtils.clamp(zoom * f, 0.58, 2.5);
  }
  canvas3.onwheel = (e) => {
    if (e.ctrlKey || e.shiftKey || S.mode === 5) {
      e.preventDefault();
      scale(Math.exp(-(e.deltaY || e.deltaX) * 0.001));
    }
  };
  function reset() {
    yaw = 0.79;
    pitch = 0.39;
    zoom = 1;
  }
  function draw(dt) {
    let cut = [2, 3, 4].includes(S.mode);
    sep += (S.spread - sep) * (1 - Math.exp(-dt * 6));
    parts.forEach((g, i) => {
      g.position.set(...offsets[i]).multiplyScalar(sep);
      g.visible = !cut || i !== 8;
    });
    liners.forEach((o, i) => (o.visible = !cut && sep < 0.025));
    halves[0].position.x = -sep * 2.1;
    halves[1].position.x = sep * 2.1;
    flow.visible = S.mode === 3 && S.wind > 0;
    if (flow.visible) {
      for (const o of flow.children)
        o.material.color.setHex(S.power > 0 ? 0xff8b27 : 0x468cab);
    }
    let active = S.mode === 4;
    angle = active ? S.t * 30 * S.speed * 0.023 : angle + dt * S.speed * 0.023;
    const flowRate = S.wind * 0.003;
    phase = active ? S.t * 30 * flowRate : phase + dt * flowRate;
    if (selected !== S.pick) {
      selected = S.pick;
      parts.forEach((g, i) =>
        g.traverse((o) => {
          if (!o.isMesh || !o.material.emissive) return;
          if (!o.userData.orig) o.userData.orig = o.material;
          if (i === selected) {
            o.userData.highlight ||= o.material.clone();
            o.material = o.userData.highlight;
            o.material.emissive.setHex(0x934000);
          } else o.material = o.userData.orig;
        }),
      );
    }
    vapour.visible = S.wind > 0 && sep < 0.05 && !(active && S.t >= 0.9);
    vapour.children.forEach((o, i) => {
      let u = (i / 12 + phase * 2) % 1;
      o.position.set(X + u * 0.15 * sin(phase * 6), 6.32 + u * 0.88, Z);
      o.scale.setScalar(0.39 + u * 0.6);
      o.material.opacity = ((1 - u) * 0.17 * S.power) / 65;
    });
    wheel.rotation.z = view.rotation.z = angle;
    fan.rotation.z = -phase * 38;
    blower.rotation.x = -angle * 5;
    rake.rotation.y = -angle * 0.64;
    needle.rotation.z = (150 - S.bt) * 0.016;
    door.rotation.x = active && S.t >= 0.9 ? -1.32 : 0;
    let power = active && S.t >= 0.9 ? 0 : S.power;
    fire.visible = power > 0;
    hot.emissive.setRGB(power * 0.019, power * 0.003, 0);
    fire.scale.y = 1;
    fire.children.forEach((o, i) => {
      o.scale.y = 0.15 + S.power * 0.011 * (1 + 0.19 * sin(i + phase * 49));
      o.position.y = 1.29 + 0.11 * o.scale.y;
    });
    beanMat.color.set(S.color);
    // Selection uses cloned materials; keep changing roast colors live on those clones.
    if (selected >= 0)
      parts[selected].traverse((o) => {
        if (o.userData.orig === beanMat) o.material.color.copy(beanMat.color);
      });
    beans.children.forEach((b, i) => {
      let u = (i * 0.618 + angle * 0.22) % 1,
        z = (i % 13) * 0.188 - 1.15;
      let a = u * 4.1 - 1.32;
      let x = sin(a) * (1.04 - (i % 4) * 0.069),
        y = -cos(a) * (0.88 + S.speed * 0.002 - (i % 4) * 0.06);
      if (u > 0.7) {
        let f = (u - 0.7) / 0.3;
        x = 0.99 - 1.83 * f;
        y = -0.12 - 0.23 * f + 0.46 * sin(pi * f);
      }
      b.position.set(x, y, z);
      if (active) {
        let f = T.MathUtils.clamp(S.t * 21 - i * 0.005, 0, 1);
        if (f < 1) {
          let through = V(0.07 * sin(i), 0.97, 1.72);
          if (f < 0.5)
            b.position.copy(V(0.09 * sin(i), 2.43, 1.67)).lerp(through, f * 2);
          else b.position.lerp(through, 2 - 2 * f);
        }
        let h = T.MathUtils.clamp((S.t - 0.9) * 23 - i * 0.009, 0, 1);
        if (h > 0) {
          let atGate = V(0.38 * sin(i), -0.85, 1.94);
          if (h < 0.45) b.position.lerp(atGate, h / 0.45);
          else
            b.position
              .copy(atGate)
              .lerp(
                V(
                  cos(i * 2.4 + angle * 0.64) * Math.sqrt(i + 5) * 0.132,
                  -1.704,
                  C +
                    0.23 +
                    sin(i * 2.4 + angle * 0.64) * Math.sqrt(i + 5) * 0.132,
                ),
                (h - 0.45) / 0.55,
              );
        }
      }
    });
    flow.children.forEach((o, i) =>
      o.position.copy(air.getPointAt((phase + i / 44) % 1)),
    );
    let aspect = el.clientWidth / el.clientHeight;
    let span = (Math.max(7.86, 10.45 / aspect) * (1 + sep * 0.52)) / zoom;
    cam.left = (-span * aspect) / 2;
    cam.right = -cam.left;
    cam.top = span / 2;
    cam.bottom = -cam.top;
    cam.updateProjectionMatrix();
    let focus = V(0.48, 3.02 + sep * 0.47, 0.67);
    cam.position
      .copy(focus)
      .addScaledVector(
        V(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)),
        20,
      );
    cam.lookAt(focus);
    R.render(scene, cam);
  }
  function snapshot() {
    return { yaw, pitch, zoom };
  }
  function restore(view) {
    pointer = null;
    if (view) ({ yaw, pitch, zoom } = view);
    else reset();
    sep = S.spread;
    resize();
    draw(0);
  }
  return { draw, scale, reset, snapshot, restore, canvas: canvas3, parts };
}
