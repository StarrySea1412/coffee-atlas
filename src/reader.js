// Points are normalized image coordinates, independent of viewport and DPR.
const catalogue = [
  {
    id: 335297,
    title: "戴面具喝咖啡的人",
    caption: "乔瓦尼·大卫　·　1775 年",
    details: [
      ["手中的杯碟", 0.53, 0.259, 3.3],
      ["桌边的壶", 0.135, 0.424, 3.1],
    ],
  },
  {
    id: 205976,
    title: "鎏金盖咖啡壶",
    caption: "迈森瓷厂　·　1723–1726 年",
    details: [
      ["壶盖与铰链", 0.505, 0.22, 2.6],
      ["壶腹彩绘", 0.545, 0.665, 2.15],
    ],
  },
  {
    id: 206004,
    title: "人物纹咖啡壶",
    caption: "迈森瓷厂　·　约 1715–1740 年",
    details: [
      ["壶盖与壶嘴", 0.565, 0.207, 2.3],
      ["帷幕与人物", 0.587, 0.67, 2],
    ],
  },
  {
    id: 2146,
    title: "银制咖啡壶",
    caption: "约瑟夫·理查森二世　·　约 1795 年",
    details: [
      ["壶嘴弧线", 0.78, 0.44, 2.25],
      ["把手接合处", 0.29, 0.298, 2.6],
    ],
  },
];
export const readerHTML = `<dialog id="workDialog" aria-labelledby="workName">
 <div class="workTop"><div><h3 id="workName"></h3><div id="workLabel"></div></div><form method="dialog"><button id="closeWork" aria-label="关闭原图" autofocus>关闭　×</button></form></div>
 <div id="workField" tabindex="0" role="group" aria-label="馆藏照片，按加减键缩放，方向键移动，数字 0 复位"><img id="workImage" class="still" draggable="false" alt=""></div>
 <div class="workBottom">
 <button id="workMap" aria-label="在缩略图上选择位置，按回车切换全貌与放大" title="点选或拖动缩略图，定位到想看的地方"><img class="still" id="workMini" draggable="false" alt=""><span id="workFrame"></span></button>
 <div id="workFocus" role="group" aria-label="查看细节"><button>全貌</button><button></button><button></button></div>
 <div id="workZoom"><button id="workMinus" aria-label="缩小藏品">−</button><output id="scaleWork">1×</output><button id="workPlus" aria-label="放大藏品">＋</button></div>
 <div id="workHelp">点图放大，或直接选择想看的细节。</div></div>
 </dialog>`;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export function mountReader({ $, all, html, collection, link }) {
  const dialog = $("workDialog"),
    field = $("workField"),
    img = $("workImage"),
    map = $("workMap"),
    frame = $("workFrame"),
    focus = all("#workFocus button");
  let record,
    target,
    scale = 1,
    dx = 0,
    dy = 0,
    baseW = 0,
    baseH = 0,
    selected = 0;
  const pointers = new Map();
  let gesture, mapGesture;
  // Intersect the image with the stage in image coordinates. A letterboxed
  // axis has a full-width/full-height frame, even when the other axis pans.
  function drawFrame(w, h) {
    if (!baseW || !baseH) return;
    const iw = baseW * scale,
      ih = baseH * scale;
    const visibleW = Math.min(1, w / iw),
      visibleH = Math.min(1, h / ih);
    frame.style.width = visibleW * 100 + "%";
    frame.style.height = visibleH * 100 + "%";
    frame.style.left = ((1 - visibleW) / 2 - dx / iw) * 100 + "%";
    frame.style.top = ((1 - visibleH) / 2 - dy / ih) * 100 + "%";
    frame.hidden = scale === 1;
  }
  function paint() {
    const w = field.clientWidth,
      h = field.clientHeight;
    const bx = Math.max(0, (baseW * scale - w) / 2),
      by = Math.max(0, (baseH * scale - h) / 2);
    dx = clamp(dx, -bx, bx);
    dy = clamp(dy, -by, by);
    img.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${scale})`;
    drawFrame(w, h);
    const magnified = scale > 1;
    if (field.classList.contains("magnified") !== magnified) {
      field.classList.toggle("magnified", magnified);
      $("workHelp").textContent =
        scale > 1
          ? "拖动大图或点小图换位置。点「全貌」复位。"
          : "点图放大，或直接选择想看的细节。";
    }
    const label = scale.toFixed(1) + "×";
    if ($("scaleWork").textContent !== label)
      $("scaleWork").textContent = label;
    $("workMinus").disabled = scale <= 1;
    $("workPlus").disabled = scale >= 4;
    focus.forEach((btn, i) => btn.setAttribute("aria-pressed", i === selected));
  }
  function aim(index) {
    selected = index;
    const [, x, y, z] = index ? record.details[index - 1] : ["", 0.5, 0.5, 1];
    scale = z;
    dx = (0.5 - x) * baseW * z;
    dy = (0.5 - y) * baseH * z;
    paint();
  }
  function measure() {
    if (
      !dialog.open ||
      !img.naturalWidth ||
      !field.clientWidth ||
      !field.clientHeight
    )
      return;
    const ratio = Math.min(
      field.clientWidth / img.naturalWidth,
      field.clientHeight / img.naturalHeight,
    );
    const w = img.naturalWidth * ratio,
      h = img.naturalHeight * ratio;
    if (baseW) {
      dx *= w / baseW;
      dy *= h / baseH;
    }
    baseW = w;
    baseH = h;
    img.style.width = w + "px";
    img.style.height = h + "px";
    img.style.visibility = "visible";
    if (selected >= 0) aim(selected);
    else paint();
  }
  new ResizeObserver(measure).observe(field);
  img.onload = measure;
  function clearGestures() {
    pointers.clear();
    gesture = mapGesture = null;
    field.classList.remove("dragging");
  }
  function open(btn) {
    target = btn;
    record = catalogue.find((item) => item.id === +btn.dataset.work);
    const meta = collection[record.id];
    clearGestures();
    selected = 0;
    scale = 1;
    dx = dy = baseW = baseH = 0;
    $("workName").textContent = record.title;
    html(
      "workLabel",
      `${record.caption}　${link("The Met · " + meta.accessionNumber, meta.objectURL)}`,
    );
    focus[1].textContent = record.details[0][0];
    focus[2].textContent = record.details[1][0];
    img.style.visibility = "hidden";
    img.alt = record.title;
    img.src = $("workMini").src = MET[record.id];
    dialog.showModal();
    paint();
    if (img.complete) measure();
  }
  all(".openWork").forEach((b) => (b.onclick = () => open(b)));
  dialog.addEventListener("close", () => {
    clearGestures();
    target?.focus({ preventScroll: true });
  });
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  });
  function navigateMap(e) {
    const box = map.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width,
      y = (e.clientY - box.top) / box.height;
    if (scale === 1) scale = 2;
    dx = (0.5 - x + mapGesture.offsetX) * baseW * scale;
    dy = (0.5 - y + mapGesture.offsetY) * baseH * scale;
    selected = -1;
    paint();
  }
  map.onpointerdown = (e) => {
    if (e.button !== 0 || mapGesture || pointers.size || !baseW) return;
    map.setPointerCapture(e.pointerId);
    mapGesture = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      offsetX: 0,
      offsetY: 0,
    };
    const box = frame.getBoundingClientRect();
    if (
      scale > 1 &&
      e.clientX >= box.left &&
      e.clientX <= box.right &&
      e.clientY >= box.top &&
      e.clientY <= box.bottom
    ) {
      mapGesture.offsetX =
        (e.clientX - box.left - box.width / 2) / map.clientWidth;
      mapGesture.offsetY =
        (e.clientY - box.top - box.height / 2) / map.clientHeight;
    } else navigateMap(e);
  };
  map.onpointermove = (e) => {
    if (e.pointerId !== mapGesture?.id) return;
    if (
      Math.hypot(e.clientX - mapGesture.x, e.clientY - mapGesture.y) < 3 &&
      !mapGesture.moved
    )
      return;
    mapGesture.moved = true;
    navigateMap(e);
  };
  map.onpointerup =
    map.onpointercancel =
    map.onlostpointercapture =
      (e) => {
        if (e.pointerId !== mapGesture?.id) return;
        if (e.type === "pointerup" && !mapGesture.moved) {
          mapGesture.offsetX = mapGesture.offsetY = 0;
          navigateMap(e);
        }
        mapGesture = null;
      };
  map.onclick = (e) => {
    if (e.detail === 0) {
      if (scale === 1) zoom(2);
      else aim(0);
    }
  };
  function zoom(next, x = 0, y = 0) {
    next = clamp(next, 1, 4);
    if (next === scale) return;
    const factor = next / scale;
    dx = x - (x - dx) * factor;
    dy = y - (y - dy) * factor;
    scale = next;
    selected = scale === 1 ? 0 : -1;
    paint();
  }
  focus.forEach((btn, i) => (btn.onclick = () => aim(i)));
  $("workMinus").onclick = () => zoom(scale - 0.5);
  $("workPlus").onclick = () => zoom(scale + 0.5);
  function position(e) {
    let r = field.getBoundingClientRect();
    return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
  }
  field.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      zoom(
        scale * Math.exp(-0.0025 * e.deltaY * (e.deltaMode ? 16 : 1)),
        ...position(e),
      );
    },
    { passive: false },
  );
  function contact() {
    let [a, b] = pointers.values();
    return b
      ? [
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])),
        ]
      : [...a, 1];
  }
  function startGesture(dragged = false) {
    const [x, y, span] = contact();
    gesture = { x, y, span, dx, dy, scale, dragged };
  }
  // This surface handles taps through pointer events. Suppress synthesized mouse
  // events on both images so a following tap on a toolbar button is independent.
  for (const surface of [field, map])
    surface.addEventListener(
      "touchstart",
      (e) => {
        if (e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
  field.onpointerdown = (e) => {
    if (e.button !== 0 || pointers.size >= 2 || mapGesture) return;
    field.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, position(e));
    startGesture(pointers.size > 1);
  };
  field.onpointermove = (e) => {
    if (!pointers.has(e.pointerId) || !gesture) return;
    pointers.set(e.pointerId, position(e));
    const [x, y, span] = contact(),
      g = gesture;
    if (!g.dragged && Math.hypot(x - g.x, y - g.y) < 5) return;
    g.dragged = true;
    scale = clamp((g.scale * span) / g.span, 1, 4);
    dx = x - ((g.x - g.dx) * scale) / g.scale;
    dy = y - ((g.y - g.dy) * scale) / g.scale;
    selected = scale === 1 ? 0 : -1;
    field.classList.toggle("dragging", scale > 1);
    paint();
  };
  function finish(e) {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size) {
      startGesture(true);
      return;
    }
    if (gesture && !gesture.dragged && e.type === "pointerup") {
      const [x, y] = position(e);
      if (
        Math.abs(x - dx) <= (baseW * scale) / 2 &&
        Math.abs(y - dy) <= (baseH * scale) / 2
      ) {
        if (scale > 1) aim(0);
        else zoom(2, x, y);
      }
    }
    clearGestures();
  }
  field.onpointerup =
    field.onpointercancel =
    field.onlostpointercapture =
      finish;
  dialog.onkeydown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const movement = {
      ArrowLeft: [48, 0],
      ArrowRight: [-48, 0],
      ArrowUp: [0, 48],
      ArrowDown: [0, -48],
    }[e.key];
    if (movement && scale > 1) {
      dx += movement[0];
      dy += movement[1];
      selected = -1;
      paint();
    } else if (["+", "="].includes(e.key)) zoom(scale + 0.5);
    else if (e.key === "-") zoom(scale - 0.5);
    else if (e.key === "0" || e.key === "Home") aim(0);
    else return;
    e.preventDefault();
  };
}
