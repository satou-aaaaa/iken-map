// SNS で貼られたときの絵（og.png 1200×630）を作る。今日の問題（答え）は入れず、遊び方の例だけ（問題データにない言い方で、正解の印も付けない。CodeRabbit mansion-kimari#1）。
// 使い方: node tools/make-og.cjs（qa/ の playwright を使う）
const path = require("path");
const { chromium } = require(path.join(__dirname, "..", "qa", "node_modules", "playwright"));
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const btn = (mk, t) => `<div style="flex:1;font-size:30px;font-weight:900;padding:14px 8px;border-radius:12px;background:#fff;border:3px solid #1f1d3a;text-align:center">${mk}<br>${t}</div>`;
  await p.setContent(`<body style="margin:0;font-family:'Noto Sans CJK JP','IPAPGothic',sans-serif">
  <div style="width:1200px;height:630px;box-sizing:border-box;padding:48px 64px;background:#f1eefa;color:#1f1d3a;display:flex;gap:48px;align-items:center">
    <div style="flex:0 0 420px">
      <div style="font-size:30px;color:#7d2246;letter-spacing:.06em">デジタル民主主義を体験</div>
      <div style="font-size:80px;font-weight:900;margin-top:8px;line-height:1.15;color:#26245e">みんなの<br><span style="color:#a8325e">意見マップ</span></div>
      <div style="font-size:34px;margin-top:14px">どのグループも<br>賛成する意見は？</div>
    </div>
    <div style="flex:1;background:#fffdfb;border:4px solid #1f1d3a;border-radius:16px;overflow:hidden">
      <svg width="580" height="210" viewBox="0 0 580 210" style="display:block;background:#26245e"><ellipse cx="130" cy="110" rx="100" ry="80" fill="#3b6fd8" fill-opacity=".2" stroke="#9fbaf2" stroke-dasharray="6 4"/><ellipse cx="450" cy="110" rx="100" ry="80" fill="#e07a22" fill-opacity=".2" stroke="#f2c49b" stroke-dasharray="6 4"/>${[[90,80],[130,120],[100,150],[160,90],[70,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#3b6fd8" stroke="#fff" stroke-width="2"/>`).join("")}${[[420,80],[460,120],[500,90],[440,150],[490,140]].map(([x,y])=>`<path d="M${x} ${y-13} L${x+13} ${y+10} L${x-13} ${y+10} Z" fill="#e07a22" stroke="#fff" stroke-width="2"/>`).join("")}<path d="M290 80 l9 19 21 2 -16 14 5 21 -19 -11 -19 11 5 -21 -16 -14 21 -2 Z" fill="#ffe27a" stroke="#1f1d3a" stroke-width="2"/></svg>
      <div style="display:flex;gap:10px;padding:16px">${btn("👍", "賛成")}${btn("👎", "反対")}${btn("➖", "パス")}</div>
    </div>
  </div></body>`);
  await p.screenshot({ path: path.join(__dirname, "..", "og.png") });
  await b.close();
})();
