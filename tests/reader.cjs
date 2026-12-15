const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url"),
  { resolve } = require("node:path");
(async () => {
  let b = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--disable-webgl"],
  });
  try {
    for (const [tag, width, height] of [
      ["desktop", 1180, 880],
      ["mobile", 390, 844],
      ["compact", 995, 555],
      ["landscape", 740, 360],
    ]) {
      const mobile = tag === "mobile" || tag === "landscape";
      let p = await b.newPage({
        viewport: { width, height },
        hasTouch: mobile,
        isMobile: mobile,
        offline: true,
      });
      let errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("requestfailed", (r) => errors.push(r.url().slice(0, 70)));
      p.setDefaultTimeout(6000);
      await p.goto(pathToFileURL(resolve("docs/index.html")).href + "#archive");
      const l = (q) => p.locator(q),
        click = (q) => (mobile ? l(q).tap() : l(q).click()),
        z = () => l("#scaleWork").innerText(),
        transform = () => l("#workImage").evaluate((el) => el.style.transform),
        photo = async (id) => {
          await p.screenshot({ path: `${tag}-reader-${id}.png` });
        };
      await p.waitForFunction(
        () =>
          document.querySelector("#archive").getBoundingClientRect().top <
          innerHeight,
      );
      assert.equal(await l("#comparison,#displayCase").count(), 0);
      const pot = '[data-work="206004"]';
      await click(pot);
      const assertFrame = async () => {
        const [stage, img, map, box] = await Promise.all(
          ["#workField", "#workImage", "#workMap", "#workFrame"].map((q) =>
            l(q).boundingBox(),
          ),
        );
        assert(box && map && box.height > 0 && box.width > 0);
        for (const [axis, extent] of [
          ["x", "width"],
          ["y", "height"],
        ]) {
          const start = Math.max(0, (stage[axis] - img[axis]) / img[extent]);
          const end = Math.min(
            1,
            (stage[axis] + stage[extent] - img[axis]) / img[extent],
          );
          assert(
            Math.abs(box[axis] - (map[axis] + map[extent] * start)) < 1.1,
            `Frame ${axis}`,
          );
          assert(
            Math.abs(box[extent] - map[extent] * (end - start)) < 1.1,
            `Frame ${extent}`,
          );
        }
      };
      const assertFit = async () => {
        await p.waitForFunction(
          () =>
            document.querySelector("#workImage").style.visibility === "visible",
        );
        const a = await l("#workField").boundingBox(),
          i = await l("#workImage").boundingBox();
        assert(
          i.y >= a.y - 1 &&
            i.y + i.height <= a.y + a.height + 1 &&
            i.x >= a.x - 1 &&
            i.x + i.width <= a.x + a.width + 1,
        );
        assert.equal(await z(), "1.0×");
        assert.equal(await l("#workFrame").isVisible(), false);
        assert(await l("#workMinus").isDisabled());
        assert(
          await l("#workDialog").evaluate(
            (d) => d.scrollWidth <= d.clientWidth + 1,
          ),
        );
        assert(
          await p.evaluate(
            () =>
              document.querySelector("#workDialog").scrollHeight <=
              document.querySelector("#workDialog").clientHeight + 1,
          ),
        );
      };
      await assertFit();
      const originalY = await p.evaluate(() => scrollY);
      await photo("full");
      await click("#workFocus button:last-child");
      assert.equal(await z(), "2.0×");
      await assertFrame();
      const detailY = (await l("#workFrame").boundingBox()).y;
      await photo("detail");
      let before = await transform(),
        r = await l("#workField").boundingBox(),
        x = r.x + r.width / 2,
        y = r.y + r.height / 2;
      await p.mouse.move(x - 50, y - 40);
      await p.mouse.move(x + 55, y + 20);
      assert.equal(await transform(), before);
      const cd = await p.context().newCDPSession(p);
      const t = (type, coords) =>
        cd.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: coords.map(([x, y], id) => ({ id, x, y })),
        });
      if (mobile) {
        await t("touchStart", [[x, y]]);
        await t("touchMove", [[x, y + 50]]);
        await t("touchEnd", []);
        assert.notEqual(await transform(), before);
        await assertFrame();
        await click("#workFocus button:first-child");
        await assertFit();
        await t("touchStart", [
          [x - 25, y],
          [x + 25, y],
        ]);
        await t("touchMove", [
          [x - 50, y],
          [x + 50, y],
        ]);
        await t("touchEnd", []);
        assert(Math.abs(parseFloat(await z()) - 2) < 0.1);
        await click("#workFocus button:first-child");
        await p.touchscreen.tap(x, y);
        assert.equal(await z(), "2.0×");
      } else {
        await p.mouse.move(x, y);
        await p.mouse.down();
        await p.mouse.move(x, y + 60, { steps: 6 });
        await p.mouse.up();
        assert.notEqual(await transform(), before);
        assert.equal(await z(), "2.0×");
        await p.mouse.wheel(0, -140);
        await p.waitForTimeout(160);
        assert(parseFloat(await z()) > 2);
        await p.keyboard.press("0");
        await assertFit();
        await p.mouse.click(x, y);
        assert.equal(await z(), "2.0×");
        await p.keyboard.press("ArrowUp");
      }
      await click("#workFocus button:first-child");
      await assertFit();
      const mini = await l("#workMap").boundingBox(),
        mx = mini.x + mini.width / 2,
        my = mini.y + mini.height * 0.11;
      if (mobile) await p.touchscreen.tap(mx, my);
      else await p.mouse.click(mx, my);
      assert.equal(await z(), "2.0×");
      await assertFrame();
      let initial = await l("#workFrame").boundingBox();
      assert(initial.y < detailY - 5);
      const sy = initial.y + initial.height * 0.5,
        ey = mini.y + mini.height * 0.85;
      if (mobile) {
        await t("touchStart", [[mx, sy]]);
        await t("touchMove", [[mx, ey]]);
        await t("touchEnd", []);
      } else {
        await p.mouse.move(mx, sy);
        await p.mouse.down();
        await p.mouse.move(mx, ey, { steps: 5 });
        await p.mouse.up();
      }
      await assertFrame();
      assert((await l("#workFrame").boundingBox()).y > initial.y + 10);
      await click("#workFocus button:first-child");
      await assertFit();
      await click("#workPlus");
      await click("#workPlus");
      assert.equal(await z(), "2.0×");
      await click("#workMinus");
      assert.equal(await z(), "1.5×");
      await click("#workFocus button:nth-child(2)");
      assert.equal(await z(), "2.3×");
      await assertFrame();
      assert((await l("#workFrame").boundingBox()).y < detailY - 5);
      await photo("lid");
      for (let i = 0; i < 4; i++) await click("#workPlus");
      assert.equal(await z(), "4.0×");
      assert(await l("#workPlus").isDisabled());
      await assertFrame();
      await click("#closeWork");
      await p.waitForTimeout(100);
      assert.equal(await l("dialog[open]").count(), 0);
      assert(Math.abs((await p.evaluate(() => scrollY)) - originalY) < 3);
      assert.equal(
        await p.evaluate(() => document.activeElement.dataset.work),
        "206004",
      );
      await click(pot);
      await assertFit();
      await p.keyboard.press("Escape");
      assert.equal(await l("dialog[open]").count(), 0);
      for (const id of [335297, 205976, 2146]) {
        await click(`[data-work="${id}"]`);
        await assertFit();
        await click("#workFocus button:nth-child(2)");
        await assertFrame();
        await click("#workFocus button:last-child");
        await assertFrame();
        await click("#workFocus button:first-child");
        await assertFit();
        if (mobile) await click("#closeWork");
        else await p.mouse.click(4, 4);
        assert.equal(await l("dialog[open]").count(), 0);
      }
      if (tag === "mobile") {
        await click(pot);
        await assertFit();
        await click("#workFocus button:last-child");
        for (const [w, h] of [
          [740, 360],
          [320, 640],
          [390, 844],
        ]) {
          await p.setViewportSize({ width: w, height: h });
          await p.waitForTimeout(150);
          await assertFrame();
          assert.equal(await z(), "2.0×");
          assert(
            await l("#workDialog").evaluate(
              (d) => d.scrollWidth <= d.clientWidth + 1,
            ),
          );
        }
        await click("#workFocus button:first-child");
        await assertFit();
        await click("#closeWork");
      }
      assert.deepEqual(errors, []);
      console.log(
        tag,
        "fit/inspect/hover/drag/zoom/frame/map/reset/close/reopen PASS",
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
