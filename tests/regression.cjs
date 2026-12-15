const { chromium } = require("playwright-core"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--enable-unsafe-swiftshader"],
  });
  let failures = [];
  try {
    for (let mobile of [false, true]) {
      let p = await b.newPage({
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1366, height: 768 },
        offline: true,
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => failures.push(e.message));
      await p.goto(
        require("url").pathToFileURL(
          require("path").resolve(process.argv[2] || "docs/index.html"),
        ).href,
      );
      let check = (n, v, expect) => {
          console.log(mobile ? "mobile" : "desktop", n, v, "expected", expect);
          if (v !== expect) failures.push(n);
        },
        go = async (i) => {
          await p.evaluate(
            (i) => document.getElementById("ch" + i).scrollIntoView(),
            i,
          );
          await p.waitForTimeout(210);
        },
        set = async (q, n) =>
          p.locator(q).evaluate((el, n) => {
            el.value = n;
            el.dispatchEvent(new Event("input"));
          }, n),
        click = (q) => p.locator(q).evaluate((o) => o.click()),
        val = (q) => p.locator(q).inputValue();
      if (mobile) {
        let cd = await p.context().newCDPSession(p);
        const swipe = (type, y) =>
          cd.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: y ? [{ x: 190, y }] : [],
          });
        await swipe("touchStart", 680);
        for (let i = 1; i <= 8; i++) {
          await swipe("touchMove", 680 - i * 24);
          await p.waitForTimeout(35);
        }
        await swipe("touchEnd");
        await p.waitForTimeout(380);
        check("swipe over model", await p.evaluate(() => scrollY > 80), true);
      }
      await go(3);
      await set("#spread", 63);
      await click("#parts button:nth-child(2)");
      await go(4);
      await go(3);
      check("spread", await val("#spread"), "63");
      check("part", await p.locator("#parts .active").count(), 1);
      await p.screenshot({
        path: `${mobile ? "mobile" : "desktop"}-spread-return.png`,
      });
      await click("#modes button:nth-child(3)");
      await click("#reset");
      check(
        "camera only",
        await p
          .locator("#modes button:nth-child(3)")
          .getAttribute("aria-pressed"),
        "true",
      );
      await go(4);
      await set("#knobs label:nth-child(2) input", 0);
      check(
        "closed damper",
        (await p.locator("#heatInfo").innerText()).includes("风门已关闭"),
        true,
      );
      await set("#knobs label:nth-child(2) input", 60);
      await set("#knobs label:first-child input", 0);
      check(
        "heat off",
        (await p.locator("#heatInfo").innerText()).includes("火力已关闭"),
        true,
      );
      await set("#knobs label:first-child input", 65);
      await go(5);
      await set("#time", 965);
      await go(6);
      await go(5);
      check("cooling", await val("#time"), "965");
      const bt = await p.locator("#marker").getAttribute("cy");
      await go(4);
      check(
        "fixed thermal example independent of timeline",
        await p.locator("#marker").getAttribute("cy"),
        bt,
      );
      await go(5);
      await p.screenshot({
        path: `${mobile ? "mobile" : "desktop"}-cooling-return.png`,
      });
      await go(6);
      await set(".trial:first-child input", 7);
      await click("#experiments button:last-child");
      await set(".trial:last-child input", 95);
      await click("#experiments button:first-child");
      check("lab A", await val(".trial:first-child input"), "7");
      await click("#experiments button:last-child");
      check("lab B", await val(".trial:last-child input"), "95");
      await go(1);
      await set("#peel", 0);
      await click("#layers button:nth-child(4)");
      check("reveal layer", +(await val("#peel")) > 50, true);
      await go(5);
      await set("#time", 995);
      await click("#ch5 .play");
      await p.waitForTimeout(710);
      check("end", await val("#time"), "1000");
      await click("#ch5 .play");
      await p.waitForTimeout(580);
      await click("#ch5 .play");
      let stop = await val("#time");
      await p.waitForTimeout(440);
      check(
        "replay & pause",
        +stop > 0 && +stop < 150 && (await val("#time")) === stop,
        true,
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
  console.log("failed", failures);
  if (failures.length) process.exitCode = 1;
})();
