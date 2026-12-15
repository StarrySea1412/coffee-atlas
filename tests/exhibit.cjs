const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--disable-webgl"],
  });
  try {
    for (let m of [false, true]) {
      let p = await b.newPage({
        viewport: m
          ? { width: 390, height: 844 }
          : { width: 1140, height: 920 },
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
      p.setDefaultTimeout(4000);
      const l = (q) => p.locator(q),
        click = (q) => (m ? l(q).tap() : l(q).click()),
        set = (q, v) =>
          l(q).evaluate((e, v) => {
            e.value = v;
            e.dispatchEvent(new Event("input"));
          }, v),
        snap = async (q, name) => {
          await l(q).evaluate((e) => e.scrollIntoView());
          await p.waitForTimeout(200);
          await p.screenshot({
            path: (m ? "mobile" : "desktop") + "-story-" + name + ".png",
          });
        };
      assert.equal(await l("#wheel,#shelf,#taster,#comparison").count(), 0);
      for (let i = 1; i <= 2; i++) {
        await click(`#experiments button:nth-child(${i})`);
        await set(".trial:first-child input", 55);
        await set(".trial:last-child input", 55);
        assert((await l("#conclusion").innerText()).includes("重合"));
        await set(".trial:first-child input", 89);
        assert((await l("#conclusion").innerText()).includes("样本 1"));
        await set(".trial:first-child input", 20);
        await snap("#ch6", "compare" + i);
      }
      await click(".archiveLink");
      await snap("#culture", "print");
      await snap("#archive", "objects");
      for (let id of [335297, 205976, 206004, 2146]) {
        await click(`[data-work="${id}"]`);
        assert(await l("#workDialog").isVisible());
        await l("#workImage").evaluate((e) => e.decode());
        assert(
          (await l("#workLabel a").getAttribute("href")).endsWith("" + id),
        );
        if (m || id === 2146) await click("#closeWork");
        else await p.keyboard.press("Escape");
        assert(!(await l("#workDialog").isVisible()));
      }
      await click("#toMoka");
      assert.equal(await l("#objectName").innerText(), "摩卡壶");
      assert(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
      );
      assert.deepEqual(errors, []);
      console.log(m ? "mobile" : "desktop", "PASS");
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
