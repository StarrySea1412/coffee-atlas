const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (let mobile of [false, true]) {
      let p = await b.newPage({
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1440, height: 950 },
        isMobile: mobile,
        hasTouch: mobile,
        offline: true,
        reducedMotion: "reduce",
      });
      const errors = [];
      p.on("pageerror", (e) => {
        console.log(e.message);
        errors.push(e.message);
      });
      await p.goto(
        require("url").pathToFileURL(require("path").resolve("docs/index.html"))
          .href,
      );
      p.setDefaultTimeout(4000);
      const l = (q) => p.locator(q),
        click = (q) => (mobile ? l(q).tap() : l(q).click()),
        snap = async (n, q) => {
          if (q)
            await l(q).evaluate((e) => e.scrollIntoView({ block: "center" }));
          await p.waitForTimeout(290);
          await p.screenshot({
            path: (mobile ? "mobile" : "desktop") + "-museum-" + n + ".png",
          });
        },
        set = (q, v) =>
          l(q).evaluate((e, v) => {
            e.value = v;
            e.dispatchEvent(new Event("input"));
          }, v),
        nav = async (i) => {
          if (mobile) await click("#menu");
          await click(`nav a:nth-child(${i})`);
          await p.waitForTimeout(200);
          assert.equal(await l("nav a.active").count(), 1);
          assert.equal(
            await l("nav a.active").getAttribute("href"),
            new URL(p.url()).hash,
          );
        };
      await snap("start");
      await snap("guide", "#guide");
      for (let i = 1; i <= 8; i++) {
        await nav(i);
        console.log(mobile, i, new URL(p.url()).hash);
        if (i === 1) {
          await click("#species summary");
          await click("#species summary");
        }
        if (i === 2) {
          const before = await l("#latitudeLine").boundingBox();
          await set("#latitude", 17);
          assert((await l("#latitudeLine").boundingBox()).y < before.y);
          for (const [k, threshold] of [
            [2, "1,000"],
            [3, "700"],
            [1, "1,000"],
          ]) {
            const selector = `#routes button:nth-child(${k})`;
            await click(selector);
            assert.equal(await l("#latitude").inputValue(), "17");
            assert.equal(await l("#altRead b").innerText(), threshold);
            assert(
              (await l("#altSource a").innerText()).includes(
                await l(selector).innerText(),
              ),
            );
          }
          await snap("origin");
        }
        if (i === 3) {
          await click("#prevStep");
          await click("#nextStep");
          for (let k of [1, 2, 4, 5, 3])
            await click(`#steps button:nth-child(${k})`);
          await snap("process");
        }
        if (i === 5) {
          for (let k = 1; k <= 6; k++)
            await click(`#dates button:nth-child(${k})`);
          await click("#gallery button:nth-child(2)");
          await snap("era", "#catalogue");
        }
        if (i === 7) {
          await click("#experiments button:first-child");
          await set(".trial:first-child input", 18);
          await snap("taste", "#ch6 .split");
        }
        if (i === 8) {
          await snap("met", ".printStory");
          await snap("pots", ".potRow");
          await click("#toMoka");
          assert.equal(await l("#objectName").textContent(), "摩卡壶");
        }
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
        );
      }
      assert.deepEqual(errors, []);
      console.log("ok");
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
