const fs = require("fs");
fs.mkdirSync("docs", { recursive: true });
const notices = ["LICENSE", "anatomy/LICENSE", "OFL.txt", "THREE-LICENSE.txt"]
  .map((p) => fs.readFileSync(p, "utf8"))
  .join("\n");
const read = (p) => fs.readFileSync("src/" + p, "utf8"),
  data = (p, m = "image/webp") =>
    "data:" + m + ";base64," + fs.readFileSync("src/" + p).toString("base64");
const js = require("esbuild").buildSync({
  entryPoints: ["src/app.js"],
  bundle: true,
  write: false,
  minify: true,
  define: {
    MET: JSON.stringify(
      Object.fromEntries(
        [205976, 206004, 2146, 335297].map((n) => [n, data(`met${n}.webp`)]),
      ),
    ),
    APART: JSON.stringify(data("apart.webp")),
    CUT: JSON.stringify(data("cut.webp")),
    ASSETS: JSON.stringify(
      Array.from({ length: 34 }, (_, i) => data(i + ".webp")),
    ),
    STILL: JSON.stringify(data("static.webp")),
  },
}).outputFiles[0].text;
const page = read("index.html")
  .replace(
    "</html>",
    () => `<!--\n${notices.replaceAll("--", "- -")}\n--></html>`,
  )
  .replace("/*STYLE*/", () =>
    read("style.css").replace("FONT", data("title.ttf", "font/ttf")),
  )
  .replace("/*JS*/", () => js.replaceAll("</script", "<\\/script"));
fs.writeFileSync("docs/index.html", page);
fs.writeFileSync("docs/.nojekyll", "");
console.log(`Built docs/index.html (${Buffer.byteLength(page)} bytes)`);
