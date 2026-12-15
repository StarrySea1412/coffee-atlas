const { chromium } = require("playwright-core"),
  assert = require("assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (let m of [false, true]) {
      let p = await b.newPage({
        viewport: m
          ? { width: 390, height: 844 }
          : { width: 1440, height: 950 },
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
        click = async (q) => (m ? l(q).tap() : l(q).click()),
        set = (q, x) =>
          l(q).evaluate((el, x) => {
            el.value = x;
            el.dispatchEvent(new Event("input"));
          }, x),
        snap = async (q, n) => {
          await l(q).evaluate((e) => e.scrollIntoView({ block: "center" }));
          await p.waitForTimeout(200);
          await p.screenshot({
            path: (m ? "mobile" : "desktop") + "-brew-" + n + ".png",
          });
        };
      if (m) await click("#menu");
      await click('nav a[href="#ch7"]');
      assert(p.url().endsWith("#ch7"));
      let names = new Set();
      for (let i = 1; i <= 6; i++) {
        await click("#gallery button:nth-child(" + i + ")");
        names.add(await l("#objectName").innerText());
        await l("#objectPhoto").evaluate((el) => el.decode());
      }
      assert.equal(names.size, 6);
      await click("#gallery button:nth-child(2)");
      await snap("#gallery", "collection");
      for (let i = 0; i < 8; i++) {
        await click("#brewParts button:nth-child(" + (i + 1) + ")");
        assert.equal(
          await l(".component.on").getAttribute("data-part"),
          String(i),
        );
        await click('.component[data-part="' + i + '"]>circle:last-of-type');
        assert.equal(
          await l("#brewName").innerText(),
          await l(".component.on").getAttribute("aria-label"),
        );
      }
      await click("#branchMode button:first-child");
      await click("#brewPlay");
      await p.waitForTimeout(620);
      await click("#brewPlay");
      assert(+(await l("#shotTime").inputValue()) > 0);
      await set("#shotTime", 52);
      assert.equal(await l("#pour").evaluate((e) => e.style.opacity), "1");
      await click("#brewParts button:nth-child(4)");
      await snap(".brewBench", "machine");
      await set("#shotTime", 93);
      assert.equal(await l("#drain").evaluate((e) => e.style.opacity), "1");
      await click("#branchMode button:last-child");
      await set("#shotTime", 63);
      assert.equal(await l("#wandFlow").evaluate((e) => e.style.opacity), "1");
      assert.equal(await l("#pour").evaluate((e) => e.style.opacity), "0");
      await set("#shotTime", 100);
      await click("#brewPlay");
      await p.waitForTimeout(240);
      assert(+(await l("#shotTime").inputValue()) < 50);
      assert((await l(".yield").innerText()).includes("36"));
      await set("#dose", 20);
      await set("#ratio", 2.5);
      assert((await l(".yield").innerText()).includes("50"));
      let result = await l("#recipeResult").innerText();
      await set("#grind", 4);
      assert.notEqual(result, await l("#recipeResult").innerText());
      await snap(".recipe", "ratio");
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      assert.deepEqual(errors, []);
      console.log(m ? "mobile" : "desktop", "passed");
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
