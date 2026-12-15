const { chromium } = require("playwright-core");
const fs = require("fs");
(async () => {
  let b = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--disable-webgl"],
  });
  try {
    let p = await b.newPage({ reducedMotion: "reduce" });
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("docs/index.html"))
        .href,
    );
    let urls = new Set();
    for (const q of ["#routes button", "#gallery button"])
      for (const item of await p.locator(q).all()) {
        await item.evaluate((o) => o.click());
        for (const u of await p
          .locator('a[href^="https"]')
          .evaluateAll((a) => a.map((i) => i.href)))
          urls.add(u);
      }
    let queue = [...urls],
      out = [];
    async function check() {
      while (queue.length) {
        const u = queue.shift(),
          tab = await b.newPage();
        let status;
        try {
          let r = await tab.goto(u, {
            timeout: 18000,
            waitUntil: "domcontentloaded",
          });
          await tab.waitForTimeout(2200);
          status = [r.status(), (await tab.title()).slice(0, 95)];
        } catch (e) {
          status = [0, e.message.slice(0, 65)];
        }
        console.log(u, ...status);
        out.push([u, ...status]);
        await tab.close();
      }
    }
    await Promise.all(Array.from({ length: 4 }, check));
    fs.writeFileSync("urlresults.json", JSON.stringify(out, null, 2));
  } finally {
    await b.close();
  }
})();
