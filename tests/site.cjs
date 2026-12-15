const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const url = process.argv[2] || require("../package.json").homepage;
const rooms = [
  "ch1",
  "origin",
  "processHall",
  "ch3",
  "ch7",
  "extract",
  "ch6",
  "culture",
];
(async () => {
  const browser = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (const mobile of [false, true]) {
      const context = await browser.newContext({
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1440, height: 920 },
        hasTouch: mobile,
        isMobile: mobile,
      });
      const tag = mobile ? "mobile" : "desktop";
      const errors = [];
      const open = async (hash = "") => {
        const page = await context.newPage();
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("requestfailed", (r) => errors.push(r.url().slice(0, 100)));
        page.setDefaultTimeout(8000);
        const res = await page.goto(url + hash, { timeout: 60000 });
        assert.equal(res.status(), 200);
        assert.match(await page.title(), /Coffee Atlas 3\.1/);
        await page.waitForFunction(() =>
          document.documentElement.classList.contains("tour-ready"),
        );
        const initial = await page.evaluate(() => scrollY);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(250);
        if (hash) {
          const top = await page
            .locator(hash)
            .evaluate((n) => n.getBoundingClientRect().top);
          assert(Math.abs(top - 78) < 4, `${hash} landed at ${top}`);
          assert(
            Math.abs(initial - (await page.evaluate(() => scrollY))) < 4,
            `${hash} scrolled on startup`,
          );
        }
        assert.equal(await page.locator("nav a").count(), rooms.length);
        assert(
          await page.evaluate(
            () => document.body.scrollWidth <= innerWidth + 1,
          ),
        );
        return page;
      };
      const click = async (p, q) =>
        mobile ? p.locator(q).tap() : p.locator(q).click();
      const snap = async (p, name) => {
        if (!process.env.CAPTURE_DIR) return;
        fs.mkdirSync(process.env.CAPTURE_DIR, { recursive: true });
        await p.screenshot({
          path: require("node:path").join(
            process.env.CAPTURE_DIR,
            `${tag}-${name}.png`,
          ),
        });
      };
      const home = await open();
      await home.waitForFunction(
        () => document.querySelector("canvas")?.width > 0,
      );
      await snap(home, "home");
      await click(home, "#explode");
      await click(home, "#explode");
      for (const id of rooms) {
        if (mobile) await click(home, "#menu");
        await click(home, `nav a[href="#${id}"]`);
        await home.waitForFunction(
          (id) =>
            location.hash === "#" + id &&
            document.querySelector("nav a.active")?.hash === "#" + id &&
            Math.abs(
              document.getElementById(id).getBoundingClientRect().top - 78,
            ) < 3,
          id,
        );
      }
      assert.deepEqual(
        await home.evaluate(() =>
          Array.from(document.querySelectorAll('a[href^="#"]'))
            .filter((a) => !document.getElementById(a.hash.slice(1)))
            .map((a) => a.hash),
        ),
        [],
      );
      assert.equal(
        await home.locator("#projectSource").getAttribute("href"),
        require("../package.json").repository.url.slice(4, -4),
      );
      await click(home, 'footer a[href="#top"]');
      await home.waitForFunction(() => scrollY === 0);
      await home.close();
      console.log(tag, "home, 3D model, menus, eight rooms and return passed");
      const origin = await open("#origin");
      const ruler = origin.locator("#latitudeLine");
      const oldTop = (await ruler.boundingBox()).y;
      await origin.locator("#latitude").press("End");
      assert.equal(await origin.locator("#lat").innerText(), "北纬 23°");
      assert((await ruler.boundingBox()).y < oldTop - 20);
      assert.equal(await origin.locator("#altRead b").innerText(), "1,000");
      await snap(origin, "origin");
      await click(origin, "#routes button:last-child");
      assert.equal(await origin.locator("#altRead b").innerText(), "700");
      assert.equal(await origin.locator("#latitude").inputValue(), "23");
      await click(origin, "#mapPins button:last-child");
      assert.equal(await origin.locator("#lat").innerText(), "南纬 1.3°");
      assert.equal(await origin.locator("#routeText h3").innerText(), "肯尼亚");
      await origin.close();
      console.log(
        tag,
        "direct #origin, map, altitude and variety comparison passed",
      );
      const machines = await open("#ch7");
      await snap(machines, "machines");
      for (let i = 1; i <= 6; i++) {
        const selector = `#gallery button:nth-child(${i})`;
        await click(machines, selector);
        assert.equal(
          await machines.locator("#objectName").innerText(),
          await machines.locator(`${selector} span`).innerText(),
        );
        await machines.locator("#objectPhoto").evaluate((el) => el.decode());
      }
      await machines.close();
      const roaster = await open("#ch3");
      await click(roaster, "#modes button:nth-child(2)");
      await roaster.locator("#spread").press("End");
      assert.equal(await roaster.locator("#spread").inputValue(), "100");
      await roaster.waitForTimeout(1000);
      await snap(roaster, "roaster");
      await roaster.close();
      const archive = await open("#archive");
      await click(archive, '[data-work="206004"]');
      await click(archive, "#workFocus button:last-child");
      assert.equal(await archive.locator("#scaleWork").innerText(), "2.0×");
      assert(await archive.locator("#workFrame").isVisible());
      await snap(archive, "archive");
      await click(archive, "#workFocus button:first-child");
      assert.equal(await archive.locator("#scaleWork").innerText(), "1.0×");
      await click(archive, "#closeWork");
      await click(archive, "#toMoka");
      await archive.waitForFunction(
        () =>
          location.hash === "#ch7" &&
          document.querySelector("#objectName").textContent === "摩卡壶" &&
          Math.abs(
            document.querySelector("#ch7").getBoundingClientRect().top - 78,
          ) < 3,
      );
      assert.deepEqual(errors, []);
      await context.close();
      console.log(
        tag,
        "direct #ch7, #ch3, #archive, six machines and artwork viewer passed",
      );
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
