const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const uri = process.argv[2] || pathToFileURL(resolve("docs/index.html")).href;
const expected = [
  {
    name: "巴拿马瑰夏",
    slug: "geisha-panama",
    values: [1600, 1300, 1000],
    stops: [
      ["埃塞俄比亚", 7],
      ["坦桑尼亚", -4],
      ["哥斯达黎加", 9.9],
      ["巴拿马", 8.8],
    ],
  },
  {
    name: "波旁",
    slug: "bourbon",
    values: [1600, 1300, 1000],
    stops: [
      ["也门", 15],
      ["留尼汪岛", -21.1],
      ["巴西", -22],
    ],
  },
  {
    name: "SL28",
    slug: "sl28",
    values: [1200, 900, 700],
    stops: [
      ["坦桑尼亚北部", -3.4],
      ["肯尼亚", -1.3],
    ],
  },
];
async function test(b, tag, width, height, touch) {
  const page = await b.newPage({
    viewport: { width, height },
    offline: uri.startsWith("file:"),
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => errors.push(r.url().slice(0, 100)));
  page.setDefaultTimeout(6000);
  const res = await page.goto(uri + "#origin", { timeout: 65000 });
  if (!uri.startsWith("file:")) assert.equal(res.status(), 200);
  const loc = (q) => page.locator(q),
    click = (q) => (touch ? loc(q).tap() : loc(q).click());
  await loc("#latitudeLine").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const inspect = async (lat, route) => {
    const info = await page.evaluate(() => {
      const el = (s) => document.querySelector(s),
        rect = (s) => el(s).getBoundingClientRect();
      const box = rect("#originPlane"),
        line = rect("#latitudeLine");
      return {
        value: +el("#latitude").value,
        lineLatitude:
          (((box.y + box.height / 2 - line.y - line.height / 2) / box.height) *
            350) /
          3,
        distance: el("#latDistance").textContent,
        label: el("#lat").textContent,
        highlight: el("#altBands button[aria-pressed=true]").textContent,
        heading: el("#altRead").innerText,
        source: el("#altSource a").href,
        altitude: +el("#altRead b").innerText.replaceAll(",", ""),
        distanceHeight: +el("#latBand").getAttribute("height"),
        xOverflow: document.body.scrollWidth - innerWidth,
        sliderTop: rect("#latitude").y - rect("#origin").y,
      };
    });
    assert.equal(info.value, lat);
    assert(Math.abs(info.lineLatitude - lat) < 0.04, JSON.stringify(info));
    assert(Math.abs(info.distanceHeight - 3 * Math.abs(lat)) < 1e-6);
    assert.equal(
      info.distance,
      lat
        ? `距赤道约 ${Math.round(Math.abs(lat) * 111).toLocaleString("en-US")} 公里`
        : "位于赤道",
    );
    assert.equal(
      info.label,
      lat ? `${lat > 0 ? "北纬" : "南纬"} ${Math.abs(lat)}°` : "赤道 0°",
    );
    const i = Math.abs(lat) <= 5 ? 0 : Math.abs(lat) <= 15 ? 1 : 2;
    assert.equal(info.altitude, route.values[i]);
    assert(info.heading.includes(route.name));
    assert(info.highlight.includes(route.values[i].toLocaleString("en-US")));
    assert.equal(
      info.source,
      "https://varieties.worldcoffeeresearch.org/varieties/" + route.slug,
    );
    assert(info.xOverflow <= 1);
    return info.sliderTop;
  };
  const capture = async (id) => {
    if (!process.env.CAPTURE_DIR) return;
    fs.mkdirSync(process.env.CAPTURE_DIR, { recursive: true });
    await page.evaluate(() =>
      window.scrollTo({
        top:
          document.querySelector("#origin").getBoundingClientRect().top +
          scrollY -
          78,
        behavior: "instant",
      }),
    );
    await page.waitForTimeout(240);
    await page.screenshot({
      path: resolve(process.env.CAPTURE_DIR, `${tag}-origin-${id}.png`),
    });
  };
  const cd = touch ? await page.context().newCDPSession(page) : null;
  async function drag(selector, movement) {
    await loc(selector).scrollIntoViewIfNeeded();
    const rect = await loc(selector).boundingBox();
    const x = rect.x + rect.width * 0.5,
      y = rect.y + rect.height * 0.5;
    const scroll = await page.evaluate(() => scrollY);
    if (touch) {
      const t = (type, pts) =>
        cd.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
      await t("touchStart", [{ x, y, id: 1 }]);
      for (let i = 1; i <= 8; i++)
        await t("touchMove", [
          { x: x + (movement.x * i) / 8, y: y + (movement.y * i) / 8, id: 1 },
        ]);
      await t("touchEnd", []);
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + movement.x, y + movement.y, { steps: 10 });
      await page.mouse.up();
    }
    assert(
      Math.abs((await page.evaluate(() => scrollY)) - scroll) < 2,
      "Page scrolled while moving the ruler",
    );
  }
  const baseline = await inspect(3, expected[0]);
  await capture("start");
  const mapStart = await loc(".originPlot").screenshot();
  // Start at the native range thumb. Check visible motion within the same band.
  const slider = loc("#latitude");
  await slider.press("ArrowRight");
  await inspect(3.1, expected[0]);
  await slider.press("Home");
  await inspect(-23, expected[0]);
  await slider.evaluate((el) => {
    el.value = 0;
    el.dispatchEvent(new Event("input"));
  });
  await inspect(0, expected[0]);
  const sliderWidth = (await slider.boundingBox()).width;
  await drag("#latitude", { x: sliderWidth / 2, y: 0 });
  await inspect(23, expected[0]);
  assert(
    !mapStart.equals(await loc(".originPlot").screenshot()),
    "Ruler did not change the rendered map",
  );
  await capture("north");
  const planeHeight = (await loc("#originPlane").boundingBox()).height;
  await drag("#latHandle", { x: 0, y: planeHeight * 0.48 });
  await inspect(-23, expected[0]);
  await capture("south");
  await drag("#latHandle", { x: 0, y: -planeHeight * 0.48 });
  await inspect(23, expected[0]);
  for (const [i, route] of expected.entries()) {
    const previous = Number(await slider.inputValue());
    await click(`#routes button:nth-child(${i + 1})`);
    await inspect(previous, route);
    assert.equal(await loc("#mapPins button").count(), route.stops.length);
    assert.equal(await loc("#stops button").count(), route.stops.length);
    for (const [j, [place, lat]] of route.stops.entries()) {
      for (const group of ["#mapPins", "#stops"]) {
        await click(`${group} button[data-stop="${j}"]`);
        const position = await inspect(lat, route);
        assert(
          Math.abs(baseline - position) < 1.5,
          `Slider jumped by ${position - baseline} px`,
        );
        assert.equal(await loc("#routeText h3").innerText(), place);
        assert.equal(
          await loc(`[data-stop="${j}"][aria-pressed=true]`).count(),
          2,
        );
        const pin = await loc("#routeLine .chosen").boundingBox();
        const rule = await loc("#latitudeLine").boundingBox();
        assert(
          Math.abs(pin.y + pin.height / 2 - rule.y - rule.height / 2) < 1.2,
        );
        if (group === "#mapPins") {
          await slider.press("ArrowRight");
          assert.equal(await loc("[data-stop][aria-pressed=true]").count(), 0);
        }
      }
    }
    await capture("stop-" + (i + 1));
    for (const [j, lat] of [3, 10, 20].entries()) {
      const sign = Number(await slider.inputValue()) < 0 ? -1 : 1;
      await click(`#altBands button:nth-child(${j + 1})`);
      await inspect(lat * sign, route);
    }
    for (const n of [-15.1, -15, -5.1, -5, 0, 5, 5.1, 15, 15.1, 23]) {
      await slider.evaluate((el, v) => {
        el.value = v;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }, n);
      await inspect(n, route);
    }
  }
  await capture("sl28");
  assert.deepEqual(errors, []);
  console.log(
    tag,
    "PASS: range, map drag, distance, 9 stops via pins and names, 3 sources, 3x10 boundary checks",
  );
  await page.close();
}
(async () => {
  const browser = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--disable-webgl"],
  });
  try {
    for (const viewport of [
      ["desktop", 1440, 920, false],
      ["mobile", 390, 844, true],
      ["compact", 830, 680, false],
      ["small", 320, 720, true],
    ])
      await test(browser, ...viewport);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
