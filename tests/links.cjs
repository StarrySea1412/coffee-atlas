const { chromium } = require("playwright-core"),
  fs = require("fs");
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
    let downloads = [];
    p.context().on("page", (q) =>
      q.on("download", async (d) => {
        let path = await d.path();
        console.log("download", d.suggestedFilename(), fs.statSync(path).size);
      }),
    );
    for (let a of await p.locator("#refs a").all()) {
      let next = p
        .context()
        .waitForEvent("page", { timeout: 9000 })
        .catch(() => null);
      await a.click();
      let tab = await next;
      if (!tab) {
        console.log("no tab", await a.innerText());
        continue;
      }
      downloads.push(
        (async () => {
          try {
            await tab.waitForLoadState("domcontentloaded", { timeout: 18000 });
            await tab.waitForTimeout(5000);
            console.log(
              await a.innerText(),
              tab.url().slice(0, 70),
              (await tab.title()).slice(0, 75),
            );
          } catch {
            console.log("tab closed", await a.innerText());
          }
        })(),
      );
    }
    await Promise.all(downloads);
  } finally {
    await b.close();
  }
})();
