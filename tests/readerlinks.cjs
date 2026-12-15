const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
const collection = require("../src/collection.json");
(async () => {
  const browser = await chromium.launch({
    executablePath: require("./chrome.cjs"),
    args: ["--disable-webgl"],
  });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1180, height: 880 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(6000);
    const status = new Map();
    ctx.on("response", (res) => {
      if (res.request().isNavigationRequest())
        status.set(res.url(), res.status());
    });
    const route = pathToFileURL(resolve("docs/index.html")).href + "#archive";
    await page.goto(route);
    const records = [];
    async function visit(button, entry, kind) {
      assert.equal(await button.getAttribute("href"), entry.objectURL);
      const wait = page.waitForEvent("popup", { timeout: 19000 });
      await button.click();
      const tab = await wait;
      records.push(
        (async () => {
          try {
            await tab.waitForLoadState("domcontentloaded", { timeout: 17000 });
            await tab.waitForTimeout(800);
            const body = await tab.locator("body").innerText({ timeout: 5000 });
            console.log(
              kind,
              entry.objectID,
              status.get(entry.objectURL) || "no status",
              tab.url() === entry.objectURL,
              body.includes(entry.accessionNumber)
                ? "accession present"
                : "no accession",
              (await tab.title()).slice(0, 100),
            );
          } catch (e) {
            console.log(
              kind,
              entry.objectID,
              "unconfirmed",
              e.message.slice(0, 90),
            );
          } finally {
            await tab.close();
          }
        })(),
      );
    }
    for (const entry of Object.values(collection)) {
      const tile = page.locator(`.openWork[data-work="${entry.objectID}"]`);
      await tile.click();
      await visit(page.locator("#workLabel a"), entry, "viewer");
      assert(await page.locator("#workDialog").isVisible());
      await page.locator("#closeWork").click();
      await visit(
        page.locator(`#cultureView a[href="${entry.objectURL}"]:visible`),
        entry,
        "caption",
      );
    }
    await Promise.all(records);
  } finally {
    await browser.close();
  }
})();
