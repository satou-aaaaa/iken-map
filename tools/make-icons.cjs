// アプリのアイコン（icon-192.png・icon-512.png）を作る。藍の地に、Aのグループ（青い●）とBのグループ（橙の▲）と、まん中の★（みんなの意見マップ）。
// 使い方: node tools/make-icons.cjs（qa/ の playwright を使う）
const path = require("path");
const { chromium } = require(path.join(__dirname, "..", "qa", "node_modules", "playwright"));
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const s of [192, 512]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#26245e"/>
      <circle cx="22" cy="34" r="7" fill="#3b6fd8"/><circle cx="34" cy="52" r="7" fill="#3b6fd8"/><circle cx="18" cy="62" r="7" fill="#3b6fd8"/>
      <path d="M78 26 l8 14 h-16 Z" fill="#e07a22"/><path d="M68 48 l8 14 h-16 Z" fill="#e07a22"/><path d="M84 56 l8 14 h-16 Z" fill="#e07a22"/>
      <path d="M50 36 l4 9 10 1 -8 6 3 10 -9 -5 -9 5 3 -10 -8 -6 10 -1 Z" fill="#ffe27a"/>
      <rect x="10" y="84" width="80" height="4" rx="2" fill="#a8325e"/></svg></body>`);
    await p.screenshot({ path: path.join(__dirname, "..", `icon-${s}.png`), clip: { x: 0, y: 0, width: s, height: s } });
  }
  await b.close();
})();
