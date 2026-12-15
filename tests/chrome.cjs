const fs = require("node:fs");
const { chromium } = require("playwright-core");
const candidates = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  chromium.executablePath(),
];
module.exports = candidates.find((path) => path && fs.existsSync(path));
if (!module.exports)
  throw new Error("请安装 Chrome，或设置 CHROME 为浏览器的可执行文件路径。 ");
