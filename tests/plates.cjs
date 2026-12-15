const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--disable-webgl"],
  });
  try {
    for (let m of [false, true]) {
      let p = await b.newPage({
        viewport: m
          ? { width: 390, height: 844 }
          : { width: 1160, height: 828 },
        offline: true,
        hasTouch: m,
        isMobile: m,
        reducedMotion: "reduce",
      });
      let errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(
        require("url").pathToFileURL(require("path").resolve("docs/index.html"))
          .href,
      );
      let l = (q) => p.locator(q),
        snap = async (id, n) => {
          await l(id).evaluate((e) => e.scrollIntoView());
          await p.waitForTimeout(180);
          await p.screenshot({
            path: (m ? "mobile" : "desktop") + "-plates-" + n + ".png",
          });
        };
      let ids = new Set();
      for (let i = 0; i < 5; i++) {
        await l("#steps button").nth(i).click();
        const imgs = l("#processPlate img");
        assert.equal(await imgs.count(), [1, 3, 3, 3, 1][i]);
        for (let img of await imgs.all()) {
          await img.evaluate((e) => e.decode());
          ids.add(await img.getAttribute("src"));
        }
        await snap("#processHall", i);
      }
      assert.equal(ids.size, 11);
      await l("#prevStep").click();
      assert.equal(await l("#stepSlider").inputValue(), "3");
      await l("#nextStep").click();
      assert.equal(await l("#stepSlider").inputValue(), "4");
      await l("#stepSlider").press("Home");
      assert.equal(await l("#stepSlider").inputValue(), "0");
      for (let i of [0, 55, 100]) {
        await l("#lens").evaluate((e, i) => {
          e.value = i;
          e.dispatchEvent(new Event("input"));
        }, i);
        await snap(".tissue", "zoom" + i);
        assert.equal(
          await l("#raw").evaluate((e) => getComputedStyle(e).opacity),
          "1",
        );
        assert.equal(
          await l("#magRead").textContent(),
          (1 + i / 50).toFixed(1) + "×",
        );
      }
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      assert.deepEqual(errors, []);
      console.log(
        m ? "mobile" : "desktop",
        "11 distinct resources / 5 steps / 3 lens states PASS",
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
