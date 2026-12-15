import { mountReader, readerHTML } from "./reader.js";
// Hand-traced silhouettes in a 300 × 420 reference frame. Original photos
// stay intact in the collection record and the full-image viewer.
const pots = [
  [
    205976,
    "鎏金盖咖啡壶",
    "迈森瓷厂 · 1723–1726 年",
    "含盖高 20.6 厘米",
    "金色的边框把人物围成一幅小画。壶还没有倾斜，桌边的人就能先看到壶腹上的场景。",
    `M159 56L166 63L163 68Q194 72 192 97L206 101L197 116L194 125L234 117Q212 143 210 204Q238 264 222 334L205 374Q220 396 159 393Q107 393 124 376Q102 347 100 282Q75 292 80 269Q82 263 89 269Q106 279 77 213Q49 140 78 124Q108 110 112 148Q108 159 126 154L125 117L110 113L109 76L117 100L128 99Q127 73 156 69Z M101 251Q120 200 123 176C121 170 82 174 98 142C99 129 73 133 72 158C72 191 93 215 101 251Z`,
  ],
  [
    206004,
    "人物纹咖啡壶",
    "迈森瓷厂 · 约 1715–1740 年",
    "高 22.9 厘米",
    "壶腹上的帷幕从一边垂到另一边，像小舞台的幕布。和第一把壶相比，这里的画框本身就是画中物。",
    `M150 17Q175 17 166 45Q203 55 203 84L222 86L214 111L206 114L222 119L206 141Q202 192 236 224Q298 327 210 370Q229 396 150 396Q73 397 90 372Q9 325 67 229L86 201Q59 94 88 95L88 85L101 84Q126 47 149 46Q129 31 150 17Z M92 113Q80 133 90 186Q99 160 92 113Z`,
  ],
  [
    2146,
    "银制咖啡壶",
    "约瑟夫·理查森二世 · 约 1795 年",
    "整体高约 40 厘米",
    "视线沿着弯曲的壶嘴向上走，再看另一侧的深色把手。没有彩绘，轮廓和银面的倒影成了主角。",
    `M146 26L152 26L156 43L151 51L150 62L165 78L158 84Q152 105 184 120L179 131Q168 184 214 198L205 214Q222 222 224 186Q231 134 251 119L267 133L252 129Q237 136 231 205Q229 236 200 253Q191 293 161 322L164 332Q162 351 195 355L204 358L169 392L96 376L101 365Q154 346 137 323Q107 295 99 260L89 274L81 259L87 253Q35 160 49 112L47 99L57 98L62 105Q86 103 101 124L104 110L119 114L141 88L135 77L147 61L142 43Z M97 248L89 198Q124 177 122 154L99 138Q85 138 77 118C42 108 63 206 97 248Z`,
  ],
];
export function exhibit({ $, html, all, collection, link }) {
  const print = collection[335297];
  const detail = (x, y, caption, body) =>
    `<div class="detailRow"><svg viewBox="${x} ${y} 98 98" aria-hidden="true"><use href="#etching"/></svg><div><h4>${caption}</h4><p>${body}</p></div></div>`;
  html(
    "cultureView",
    `<div class="printStory"><figure><button class="openWork" data-work="335297" aria-label="看完整版画"><img src="${MET[335297]}" alt="戴面具的人手持杯碟，左侧桌上摆着咖啡壶"><span>查看版画细节 ＋</span></button><figcaption>《戴面具喝咖啡的人》 · 乔瓦尼·大卫，1775 年</figcaption></figure>
 <article><div class="eyebrow">PRINT　 /　 1775</div><h3>他手里端着什么？</h3><p>画里最抢眼的是黑斗篷和面具。顺着两只手看过去，才会发现一套小小的咖啡器具。</p>
 <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><image id="etching" href="${MET[335297]}" width="440" height="625"/></defs></svg>
 ${detail(186, 114, "胸前的手，托着一只碟子", "小杯坐在碟子上，杯口只露出一点。画家用几条细线，把浅色的杯沿从黑斗篷里勾了出来。")}
 ${detail(18, 215, "另一只手，伸向桌上的壶", "桌边的壶有盖、有把手，旁边还摆着小碟。把这些器物放回画里，就能看出它们各自怎么用。")}
 <div class="credit">${link("大都会艺术博物馆 · " + print.accessionNumber, print.objectURL)}</div></article></div>
 <div id="archive"><div class="eyebrow">OBJECTS　 /　 18TH CENTURY　·　V3.1</div><h3>三把壶，三种设计</h3><p>前两把来自同一家瓷厂，第三把是银壶。先看壶腹上的画，再看壶嘴的长度和弧度。</p>
 <div class="potRow">${pots
   .map(([id, title, who, height, body, path]) => {
     const w = { 205976: 581, 206004: 417, 2146: 469 }[id];
     return `<article><button class="openWork" data-work="${id}" aria-label="查看${title}全貌与细节"><svg viewBox="0 0 ${w} 624" aria-hidden="true"><defs><clipPath id="pot${id}"><path clip-rule="evenodd" transform="scale(${w / 300} ${624 / 420})" d="${path}"/></clipPath></defs><image href="${MET[id]}" width="${w}" height="624" clip-path="url(#pot${id})"/></svg><span>看全貌与细节 ＋</span></button><h4>${title}</h4><small>${who}<br>${height}</small><p>${body}</p>${link("馆藏编号 " + collection[id].accessionNumber, collection[id].objectURL)}</article>`;
   })
   .join("")}</div>
 <small class="photoCredit">图像来自纽约大都会艺术博物馆开放馆藏。壶的背景已裁去，展示大小不代表实物比例。点开器物可看全貌，也可以直接查看壶盖、纹饰等细节。</small>
 <div class="nextStudy">壶里装的是煮好的咖啡。换成摩卡壶，水又是怎样从下壶进入上壶的？ <a class="originLink" id="toMoka" href="#ch7">回到机械馆看摩卡壶 →</a></div></div>
 ${readerHTML}`,
  );
  mountReader({ $, all, html, collection, link });
}
