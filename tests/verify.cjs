const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("fs");
const url = require("node:url").pathToFileURL(
  require("node:path").resolve("docs/index.html"),
).href;
(async () => {
  let b = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--enable-unsafe-swiftshader"],
  });
  let errors = [];
  try {
    for (let test of ["desktop", "mobile", "fallback"]) {
      const m = test === "mobile",
        fb = test === "fallback";
      const page = await b.newPage({
        viewport: m
          ? { width: 390, height: 844 }
          : { width: 1440, height: 920 },
        isMobile: m,
        hasTouch: m,
        reducedMotion: "reduce",
        offline: true,
      });
      page.setDefaultTimeout(8000);
      page.on("pageerror", (e) => {
        console.log(e.message);
        errors.push(e.message);
      });
      page.on("requestfailed", (e) => errors.push(e.url().slice(0, 50)));
      if (fb)
        await page.addInitScript(() => {
          let get = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (name, ...args) {
            return name.startsWith("webgl")
              ? null
              : get.call(this, name, ...args);
          };
        });
      await page.goto(url);
      const loc = (s) => page.locator(s),
        click = async (s) => {
          if (m) await loc(s).tap();
          else await loc(s).click();
        },
        snap = async (tag) => {
          await page.waitForTimeout(370);
          await page.screenshot({ path: `${test}-${tag}.png` });
        },
        range = async (s, n) =>
          loc(s).evaluate((o, n) => {
            o.value = n;
            o.dispatchEvent(new Event("input", { bubbles: true }));
          }, n);
      const jump = async (i) => {
        if ([2, 4, 5].includes(i)) await click(`#guide a[href="#ch${i}"]`);
        else {
          if (m) await click("#menu");
          await click(`nav a[href="#ch${i}"]`);
        }
        await page.waitForTimeout(140);
        assert.ok(page.url().endsWith("#ch" + i));
        assert(
          await page.evaluate(
            () => document.body.scrollWidth <= innerWidth + 1,
          ),
        );
      };
      await snap("home");
      assert.equal(await loc("canvas").count(), fb ? 0 : 1);
      if (fb) {
        await jump(3);
        for (let i of [1, 2, 3]) {
          await click(`#modes button:nth-child(${i})`);
          await page.waitForFunction(
            () => document.querySelector("#stage img").naturalWidth > 300,
          );
        }
        await snap("apart");
        await jump(6);
        await click("#experiments button:last-child");
        await page.close();
        console.log("fallback ok");
        continue;
      }
      await click("#sound");
      await page.waitForTimeout(240);
      assert.equal(await loc("#sound span").textContent(), "音效开");
      await click("#sound");
      await click("#explode");
      await click("#explode");
      await click("#plus");
      await click("#minus");
      await click("#reset");
      const box = await loc("canvas").boundingBox();
      let x = box.x + box.width * 0.5,
        y = box.y + box.height * 0.46;
      if (m) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
      assert(await loc("#popup").isVisible());
      await click("#popup button");
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 83, y + 22, { steps: 4 });
      await page.mouse.up();
      await click("#reset");
      console.log(test, "hero, sound, pick, drag, reset");
      await click(".cta");
      assert(page.url().endsWith("#ch1"));
      await jump(1);
      await range("#peel", 0);
      await range("#peel", 100);
      for (let i = 1; i <= 6; i++)
        await click(`#layers button:nth-child(${i})`);
      await snap("cherry");
      await jump(2);
      await range("#lens", 100);
      for (let i = 1; i <= 8; i++) await click(`#chem button:nth-child(${i})`);
      await snap("chem");
      await jump(3);
      await click("#modes button:nth-child(2)");
      await range("#spread", 64);
      await range("#spread", 100);
      await page.waitForTimeout(1300);
      await snap("exploded");
      for (let i = 1; i <= 9; i++) {
        let s = `#parts button:nth-child(${i})`;
        await click(s);
        assert(
          (await loc("#partTitle").innerText()).includes(
            await loc(s).innerText(),
          ),
        );
      }
      for (let i of [3, 4, 5, 6, 1]) {
        await click(`#modes button:nth-child(${i})`);
        if (i === 5) {
          await page.waitForTimeout(430);
          await click("#roastBar button");
          assert(+(await loc("#time").inputValue()) > 0);
        }
      }
      console.log(test, "chapters 1-3");
      await jump(4);
      for (let i = 1; i <= 3; i++) {
        let v = 40 + i * 9;
        await range(`#knobs label:nth-child(${i}) input`, v);
        assert(
          (
            await loc(`#knobs label:nth-child(${i}) output`).innerText()
          ).includes(String(v)),
        );
      }
      await snap("flow");
      await jump(5);
      for (let i = 1; i <= 8; i++) {
        let s = `#stages button:nth-child(${i})`;
        await click(s);
        assert(
          (await loc("#stageName").innerText()).includes(
            await loc(s).innerText(),
          ),
        );
      }
      await range("#time", 780);
      await click("#ch5 .play");
      await page.waitForTimeout(330);
      await click("#ch5 .play");
      assert(+(await loc("#time").inputValue()) > 780);
      await click("#magnitude");
      await click("#magnitude");
      await jump(5);
      await snap("timeline");
      await jump(6);
      for (let i = 1; i <= 2; i++) {
        await click(`#experiments button:nth-child(${i})`);
        let a = await loc("#radar").innerHTML();
        await range(".trial:first-child input", 5);
        await range(".trial:last-child input", 93);
        assert.notEqual(a, await loc("#radar").innerHTML());
        await snap("lab" + i);
      }
      await click('footer>a[href="#top"]');
      assert(page.url().endsWith("#top"));
      await click(".logo");
      console.log(test, "chapters 4-6, footer OK");
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
