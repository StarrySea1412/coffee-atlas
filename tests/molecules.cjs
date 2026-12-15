const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  data = require("../src/molecules.json");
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
          : { width: 1160, height: 825 },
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
      p.setDefaultTimeout(4500);
      let l = (q) => p.locator(q),
        click = (q) => (m ? l(q).tap() : l(q).click()),
        scene = () => l("#molScene").innerHTML();
      await l("#ch2").evaluate((e) => e.scrollIntoView());
      for (let i = 0; i < 8; i++) {
        await click("#chem button:nth-child(" + (i + 1) + ")");
        let d = data[i];
        assert((await l("#substance").innerText()).includes(d.name));
        assert.equal(await l("[data-atom]").count(), d.atoms.length);
        assert(
          (await l("#molLink a").getAttribute("href")).endsWith(String(d.cid)),
        );
        await p.waitForTimeout(100);
        await p.screenshot({
          path: (m ? "mobile" : "desktop") + "-mol-" + i + ".png",
        });
        let old = await scene();
        await l("#ballstick").press("ArrowRight");
        assert.notEqual(old, await scene());
        await click("#centerMol");
        assert.equal(old, await scene());
        for (let but of await l("#elements button").all()) {
          await but.click();
          assert.equal(await but.getAttribute("aria-pressed"), "true");
          await but.click();
        }
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
        );
      }
      await click("#spinMol");
      await p.waitForTimeout(210);
      await click("#spinMol");
      let a = await scene();
      await p.waitForTimeout(210);
      assert.equal(await scene(), a);
      let r = await l("#ballstick").boundingBox();
      await p.mouse.move(r.x + 120, r.y + 110);
      await p.mouse.down();
      await p.mouse.move(r.x + 180, r.y + 150, { steps: 5 });
      await p.mouse.up();
      assert.notEqual(await scene(), a);
      assert.deepEqual(errors, []);
      console.log(m ? "mobile" : "desktop", "8 molecules PASS");
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
