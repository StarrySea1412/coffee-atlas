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
      await p.locator(".cta").click();
      await p.waitForTimeout(350);
      let sources = new Set();
      for (let i of [3, 4, 0, 1, 2, 5]) {
        let btn = p.locator("#layers button").nth(i);
        if (m) await btn.tap();
        else await btn.click();
        await p.locator("#piece").evaluate((el) => el.decode());
        sources.add(await p.locator("#piece").getAttribute("src"));
        assert.equal(
          await p.locator("#partName").textContent(),
          ["外果皮", "果肉", "果胶层", "羊皮层", "银皮", "种子"][i],
        );
        assert.equal(await p.locator("#peel").inputValue(), String(i * 20));
        if ([3, 4].includes(i))
          await p.screenshot({
            path: (m ? "mobile" : "desktop") + "-fruit-" + i + ".png",
          });
      }
      assert.equal(sources.size, 6);
      await p.locator("#peel").press("Home");
      for (let i = 0; i < 6; i++) {
        if (i) await p.locator("#peel").press("ArrowRight");
        assert.equal(
          await p.locator("#layers button").nth(i).getAttribute("aria-pressed"),
          "true",
        );
      }
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      assert.deepEqual(errors, []);
      console.log(
        m ? "mobile" : "desktop",
        "6 distinct, tabs + keyboard passed",
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
