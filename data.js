// みんなの意見マップの問題を作る（ブラウザと node の両方で使う）。
// 2つの部分がある。
//  1. 町の話し合い（THEMES の5つの意見）：賛成・反対・パスを押す。正解は無い（意見に正解はない）。
//     押し終えたら、意見マップで自分の位置と、どのグループも賛成が多い「橋わたしの意見」を見る（Polis のしくみ）。
//  2. 考える問題（KINDS）：橋わたしの意見さがし・意見の分かれ方・二次投票の点の計算・どのしくみか。正解がある。
//     しくみの説明は次のページに書いてあることだけ（2026-11-30 に読んだ。共有フォルダ games/iken-map-research.md）。
//     The Computational Democracy Project「Polis」「Opinion groups」「2014 vTaiwan」、RadicalxChange「Quadratic Voting」「Quadratic Voting in Colorado」。
//     町・グループ・賛成の割合は、しくみを体験するための作り話（実在の町・人・争点ではない）。
// 乱数 R は呼ぶ回数が同じ tag なら毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・THEMES・THEME_DAY・各文の表は最後に足すだけにし、足す種類には since:"YYYY-MM-DD"（出し始める日・公開の翌日以降）を付ける。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];

  // 出典（画面の「なぜ」と「このゲームについて」に出す）
  const SRC = {
    polis: ["The Computational Democracy Project「Polis」", "https://compdemocracy.org/Polis"],
    grp: ["The Computational Democracy Project「Opinion groups」", "https://compdemocracy.org/opinion-groups"],
    vtw: ["The Computational Democracy Project「2014 vTaiwan」", "https://compdemocracy.org/Case-studies/2014-vTaiwan/"],
    qv: ["RadicalxChange「Quadratic Voting」", "https://www.radicalxchange.org/wiki/quadratic-voting/"],
    colo: ["RadicalxChange「Quadratic Voting in Colorado」", "https://www.radicalxchange.org/wiki/colorado-qv/"],
  };

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const NAMES = ["青木さん", "石田さん", "上野さん", "岡本さん", "川口さん", "木村さん", "小林さん", "佐野さん", "田中さん", "中村さん", "原田さん", "森さん"];
  const GA = "Aのグループ", GB = "Bのグループ";

  // ---- 1. 町の話し合い（正解の無い問い）----
  // 意見ごとの賛成の割合（%）。a：Aのグループ、b：Bのグループ。作り話の数字。
  // 種類 k：br＝橋わたし（どちらも賛成が多い）・A＝Aだけ賛成が多い・B＝Bだけ賛成が多い。どのお題も br 1つ・A 2つ・B 2つ
  const THEMES = [
    { id: "koen", w: "公園", mk: "🌳", ops: [
      { t: "ボール遊びができる広場をつくる", a: 85, b: 30, k: "A" },
      { t: "静かに休めるベンチをふやす", a: 35, b: 85, k: "B" },
      { t: "トイレをきれいで使いやすくする", a: 85, b: 80, k: "br" },
      { t: "遊具を新しくする", a: 80, b: 35, k: "A" },
      { t: "夜は大きな音を出さないきまりにする", a: 30, b: 80, k: "B" },
    ] },
    { id: "tosho", w: "図書館", mk: "📚", ops: [
      { t: "勉強に使える静かな部屋をふやす", a: 30, b: 85, k: "B" },
      { t: "話しながら使える部屋をつくる", a: 85, b: 25, k: "A" },
      { t: "夜8時まで開ける日をつくる", a: 80, b: 75, k: "br" },
      { t: "マンガや雑誌をふやす", a: 80, b: 35, k: "A" },
      { t: "町の古い写真を見られるようにする", a: 30, b: 80, k: "B" },
    ] },
    { id: "eki", w: "駅前", mk: "🚉", ops: [
      { t: "自転車置き場をふやす", a: 85, b: 30, k: "A" },
      { t: "歩く人だけの道をつくる", a: 30, b: 85, k: "B" },
      { t: "車で送り迎えできる場所をつくる", a: 80, b: 30, k: "A" },
      { t: "段差をなくして通りやすくする", a: 85, b: 85, k: "br" },
      { t: "駅前に木と花をふやす", a: 35, b: 80, k: "B" },
    ] },
    { id: "matsuri", w: "お祭り", mk: "🏮", ops: [
      { t: "夜おそくまで店を出す", a: 80, b: 25, k: "A" },
      { t: "音楽の音を小さくする", a: 25, b: 80, k: "B" },
      { t: "ゴミ箱をふやして町をきれいにする", a: 85, b: 85, k: "br" },
      { t: "花火をふやす", a: 80, b: 35, k: "A" },
      { t: "休めるテントを置く", a: 35, b: 80, k: "B" },
    ] },
    { id: "kotei", w: "休日の校庭", mk: "🏫", ops: [
      { t: "休みの日も校庭でスポーツができる", a: 85, b: 30, k: "A" },
      { t: "休みの日は校庭を静かにしておく", a: 30, b: 80, k: "B" },
      { t: "災害のとき集まる場所だと看板で示す", a: 85, b: 80, k: "br" },
      { t: "校庭に夜の明かりをつける", a: 80, b: 30, k: "A" },
      { t: "校庭の木を残して日かげをふやす", a: 35, b: 85, k: "B" },
    ] },
  ];
  const THEME_BY = Object.fromEntries(THEMES.map((t) => [t.id, t]));
  const THEME_DAY = ["koen", "tosho", "eki", "matsuri", "kotei"];
  const VOTE = ["賛成", "反対", "パス"];
  const VMK = ["👍", "👎", "➖"];
  // 自分の票が、どちらのグループの多い答えと同じか。A・B の意見だけ数える（橋わたしはどちらも賛成なので数えない）
  // 返す値：{ a: Aと同じ数, b: Bと同じ数 }（0〜4）。パスはどちらにも数えない
  function sideOf(th, votes) {
    let a = 0, b = 0;
    th.ops.forEach((o, i) => {
      const v = votes[i];
      if (o.k === "br" || (v !== 0 && v !== 1)) return;
      const agreeA = o.a >= 50, agreeB = o.b >= 50, yes = v === 0;
      if (yes === agreeA) a++;
      if (yes === agreeB) b++;
    });
    return { a, b };
  }
  // マップの上の位置：-4（Aに近い）〜 +4（Bに近い）
  const posOf = (sd) => sd.b - sd.a;
  const POS = ["Aのグループに近い", "まん中あたり", "Bのグループに近い"];
  const posName = (sd) => { const x = posOf(sd); return x <= -2 ? POS[0] : x >= 2 ? POS[2] : POS[1]; };

  // ---- 2. 考える問題（正解のある問い）----
  // 2段目の選び肢：そのしくみで、ふせぎたいこと・ちがう所
  const GROUPS = {
    tasu: { name: "人数の多いグループだけで決まる", sub: "多数の横暴をふせぐ" },
    tsuyo: { name: "思いの強さが票に出ない", sub: "1人1票は、どれも同じ1票" },
    kaku: { name: "意見を書ける人が少ない", sub: "だれが文を出せるか" },
  };
  const G3 = ["tasu", "tsuyo", "kaku"];
  const METHODS = ["意見マップ（Polis）", "二次投票", "1人1票の多数決"];
  // しくみの説明（どのしくみ？の問題）。ページに書いてあることを短く言いかえた文
  const FACTS = [
    ["意見を140文字より短い文で書く", "ほかの人の意見に賛成・反対・パスを押す", "似た答えの人をグループに分ける", "どのグループも賛成した意見を見つける", "全部に答えなくても参加できる", "みんなの考えの広がりを図で見られる"],
    ["はじめに持ち点を配る", "1票は1点、2票は4点、3票は9点", "大事な話題に票を重ねて入れられる", "1つに多く入れると、ほかに使う点がへる", "持ち点をいくつかの話題に分けて使う", "どれだけ強く思うかを票であらわせる"],
    ["1人が1つの案に1票だけ入れる", "いちばん票の多い案に決める", "強く思う人も少し思う人も同じ1票", "票の数だけをくらべて決める"],
  ];
  const W_WHY = [
    "Polis では、短い文で意見を出し、ほかの人の意見に賛成・反対・パスを押す。似た答えの人をグループに分け、どのグループも賛成の意見を見つける（compdemocracy.org）。",
    "二次投票では、持ち点（ボイスクレジット）を配る。1点で1票、4点で2票、9点で3票。思いの強さを票にあらわせる（RadicalxChange）。",
    "1人1票の多数決は、1人が1票ずつ入れ、票の多い案に決める。どれだけ強く思っているかは、票の数に出ない。",
  ];
  function whichQ(m) {
    return (R) => {
      const i = ri(R, 0, FACTS[m].length - 1), nm = NAMES[ri(R, 0, NAMES.length - 1)];
      return { type: "which", media: "どのしくみ？", ask: "これは、どのしくみ？", q: `${nm}の町の話し合い：「${FACTS[m][i]}」`, opts: shuffle(R, METHODS), ans: METHODS[m], grp: null, g2: [], ask2: "", gwhy: "", v: `${i}:${nm}` };
    };
  }

  // 実際に使われた例（compdemocracy.org の vTaiwan のページ・RadicalxChange のコロラド州のページ）
  const JIREI = [
    { q: "台湾の vTaiwan で、Polis をはじめて使った話し合い（2015年8月）は？", ans: "配車サービス（Uber）のきまり", ng: ["学校の夏休みの長さ", "新しい国の祝日"], src: "vtw" },
    { q: "台湾の vTaiwan で、意見を集めるのに使った道具は？", ans: "Polis（意見マップ）", ng: ["二次投票の投票用紙", "電話の世論調査"], src: "vtw" },
    { q: "台湾の vTaiwan は、だれとだれが話し合うしくみ？", ans: "市民と政府", ng: ["政府の中の人だけ", "会社どうしだけ"], src: "vtw" },
    { q: "2019年、アメリカのコロラド州下院の民主党の会派（41人）が二次投票で決めたのは？", ans: "予算を使う法案の優先順位", ng: ["州知事を選ぶ選挙", "州の旗のデザイン"], src: "colo" },
    { q: "台湾の vTaiwan は、2014年のひまわり運動のあと、どんな人たちと作られた？", ans: "g0v という市民の技術者の集まり", ng: ["外国の大きな会社", "国の軍隊"], src: "vtw" },
    { q: "コロラド州下院の会派の二次投票で、法案の順番はどうなった？", ans: "優先する順番がはっきりした", ng: ["全部が同じ点になった", "投票がやり直しになった"], src: "colo" },
    { q: "コロラド州下院の会派の二次投票の結果に、決まりとしての力はあった？", ans: "なかった（参考として使った）", ng: ["あった（そのまま法律になった）", "州知事がひとりで決めた"], src: "colo" },
  ];
  // 正解がいちばん長い問い（1・4・5・6番目）は、まちがいの選び肢を正解と同じくらいの長さの言い方にする（2027-01-02 から。2026-12-22 game-fun：正解だけがいちばん長い 27/40）。JIREI と同じ並び。null は今までのまま
  const NG_FROM = "2027-01-02";
  const ngFix = (tag) => { const m = /(\d{4}-\d\d-\d\d)/.exec(String(tag)); return !m || m[1] >= NG_FROM; };
  const JIREI_NG2 = [
    ["小学校の夏休みの長さをのばす案", "新しい国の祝日をふやす法律の案"], null, null,
    ["州知事を決める選挙の日どり", "州の旗のデザインを変える案"],
    ["外国の大きな会社で働く人たち", "国の軍隊の中でも技術にくわしい人たち"],
    ["全部の法案が同じ点になった", "投票がもういちどやり直しになった"], null,
  ];
  function jireiQ() {
    return (R, lv, fx) => {
      const i = ri(R, 0, JIREI.length - 1), j = JIREI[i], ng = (fx && JIREI_NG2[i]) || j.ng;
      return { type: "jirei", media: "使われた例", ask: "どれ？", q: j.q, opts: shuffle(R, [j.ans, ...ng]), ans: j.ans, grp: null, g2: [], ask2: "", gwhy: "", src2: j.src, v: String(i) };
    };
  }

  // 二次投票の点（n票は n×n 点）
  const ALLOPS = THEMES.flatMap((th) => th.ops.map((o) => ({ ...o, w: th.w })));
  const TOPICS = THEMES.map((th) => th.w);
  function costQ() {
    return (R) => {
      const n = ri(R, 3, 10), nm = NAMES[ri(R, 0, NAMES.length - 1)], tp = TOPICS[ri(R, 0, TOPICS.length - 1)];
      const ans = `${n * n}点`;
      return { type: "cost", media: "二次投票", ask: "使う持ち点は？", q: `${nm}は、${tp}の話題に${n}票入れたい。二次投票では、票の数をかけ合わせた点（${n}×${n}）を使う。`, opts: shuffle(R, [ans, `${2 * n}点`, `${n + 1}点`]), ans, grp: null, g2: [], ask2: "", gwhy: "", v: `${n}:${nm}:${tp}` };
    };
  }
  // 持ち点 N で、1つの話題に入れられるいちばん多い票（n×n が N 以下の n）
  function maxQ() {
    return (R) => {
      const N = ri(R, 10, 99), n = Math.floor(Math.sqrt(N)), nm = NAMES[ri(R, 0, NAMES.length - 1)], tp = TOPICS[ri(R, 0, TOPICS.length - 1)];
      return { type: "cost", media: "二次投票", ask: "いちばん多くて何票？", q: `${nm}の持ち点は${N}点。全部を${tp}の話題1つに使う。（n票は n×n 点）`, opts: shuffle(R, [`${n}票`, `${n + 1}票`, `${n - 1}票`]), ans: `${n}票`, grp: null, g2: [], ask2: "", gwhy: "", why: `${n}票は${n * n}点、${n + 1}票は${(n + 1) * (n + 1)}点。${N}点で入れられるのは${n}票まで。`, v: `${N}:${nm}:${tp}` };
    };
  }
  // 3つ目の話題に入れられる票（2026-12-28 から出る。n票は n×n 点・残りの持ち点を出して、2回かけるの逆をする）
  function threeQ() {
    return (R) => {
      let N, x, y, rest, z, tries = 0;
      do { N = ri(R, 5, 12) * 10; x = ri(R, 2, 6); y = ri(R, 2, 6); rest = N - x * x - y * y; z = Math.floor(Math.sqrt(Math.max(rest, 0))); tries++; } while ((z < 3 || z === x || z === y) && tries < 80);
      if (z < 3) { N = 100; x = 3; y = 4; rest = 75; z = 8; }
      const [t1, t2, t3] = pickN(R, TOPICS, 3), nm = NAMES[ri(R, 0, NAMES.length - 1)];
      const below = ri(R, 0, 2), wrong = [...[z - 1, z - 2].slice(0, below), ...[z + 1, z + 2].slice(0, 2 - below)];
      const opts = shuffle(R, [z, ...wrong].map((v) => `${v}票`));
      return { type: "cost", media: "二次投票", ask: `${t3}にいちばん多くて何票？`, q: `${nm}の持ち点は${N}点。${t1}に${x}票、${t2}に${y}票入れた。のこりの点を全部、${t3}に使う。（n票は n×n 点）`, opts, ans: `${z}票`, grp: "tsuyo", g2: G3.slice(), ask2: "二次投票が、1人1票とちがう所は？", gwhy: Q_WHY2, why: `${x}票は${x * x}点、${y}票は${y * y}点で、のこりは${rest}点。${z}票は${z * z}点、${z + 1}票は${(z + 1) * (z + 1)}点なので、${z}票まで。`, v: `${N}:${x}:${y}:${z}` };
    };
  }
  const Q_WHY2 = "二次投票は、思いの強さを票にあらわせる。1人1票では、強く思う人も同じ1票（RadicalxChange）。";
  // 2つの話題に入れたあとの、残りの持ち点
  function leftQ() {
    return (R) => {
      let N, x, y, tries = 0;
      do { N = ri(R, 4, 10) * 10; x = ri(R, 1, 6); y = ri(R, 1, 6); tries++; } while (x * x + y * y > N && tries < 40);
      if (x * x + y * y > N) { N = 100; }
      const [t1, t2] = pickN(R, TOPICS, 2), nm = NAMES[ri(R, 0, NAMES.length - 1)], left = N - x * x - y * y;
      // まちがいの選び肢：かけずに足した・2倍にした・2つの票を足してからかけた（0より小さいもの・同じ数は使わない）
      const cands = [N - x - y, N - 2 * x - 2 * y, N - (x + y) * (x + y), left + x + y, left + 1].filter((v, i, a) => v >= 0 && v !== left && a.indexOf(v) === i);
      const opts = shuffle(R, [left, ...cands.slice(0, 2)].map((v) => `${v}点`));
      return { type: "cost", media: "二次投票", ask: "残りの持ち点は？", q: `${nm}の持ち点は${N}点。${t1}に${x}票、${t2}に${y}票入れた。（n票は n×n 点）`, opts, ans: `${left}点`, grp: "tsuyo", g2: G3.slice(), ask2: "二次投票が、1人1票とちがう所は？", gwhy: Q_WHY2, why: `${x}票は${x * x}点、${y}票は${y * y}点。${N}−${x * x}−${y * y}＝${left}点。`, v: `${N}:${x}:${y}:${t1}:${t2}:${nm}` };
    };
  }
  // 持ち点の中におさまる入れ方
  function fitQ() {
    return (R) => {
      const N = ri(R, 3, 8) * 5, [t1, t2] = pickN(R, TOPICS, 2), nm = NAMES[ri(R, 0, NAMES.length - 1)];
      const all = [];
      for (let x = 1; x <= 7; x++) for (let y = 1; y <= 7; y++) all.push([x, y]);
      const okL = all.filter(([x, y]) => x * x + y * y <= N && x * x + y * y >= N - 12), ngL = all.filter(([x, y]) => x * x + y * y > N && x + y <= 9);
      const ok = okL[ri(R, 0, okL.length - 1)], ng = pickN(R, ngL.filter(([x, y]) => x + y >= ok[0] + ok[1] - 1), 2);
      const txt = ([x, y]) => `${t1}${x}票・${t2}${y}票`;
      return { type: "cost", media: "二次投票", ask: "持ち点の中で入れられるのは？", q: `${nm}の持ち点は${N}点。（n票は n×n 点）`, opts: shuffle(R, [ok, ...ng].map(txt)), ans: txt(ok), grp: "tsuyo", g2: G3.slice(), ask2: "二次投票が、1人1票とちがう所は？", gwhy: Q_WHY2, why: `${ok[0]}票は${ok[0] * ok[0]}点、${ok[1]}票は${ok[1] * ok[1]}点。あわせて${ok[0] * ok[0] + ok[1] * ok[1]}点で、${N}点の中におさまる。`, v: `${N}:${ok}:${ng.join("/")}:${t1}:${t2}:${nm}` };
    };
  }

  // ---- 票の表の問題 ----
  // どちらのグループも反対が多い意見（作り話）
  const LOW = ["公園をなくして倉庫にする", "図書館を週1日だけ開ける", "お祭りをやめる", "駅前の明かりを全部消す", "校庭を一年中しめる", "公園の木を全部切る"];
  const clamp = (v) => Math.max(5, Math.min(95, v));
  // 表の絵（意見ごとに A・B の賛成の割合。文字でも書く）
  function tableSvg(rows, sizes) {
    const h = 30 + rows.length * 64, esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const label = rows.map((r) => `${r.t}：A ${r.a}%・B ${r.b}%`).join("。");
    const bar = (y, v, c, mk) => `<text x="16" y="${y + 13}" font-size="13" fill="#20204a" font-weight="700">${mk}</text><rect x="44" y="${y}" width="200" height="16" rx="4" fill="#fff" stroke="#20204a" stroke-width="1.2"/><rect x="44" y="${y}" width="${v * 2}" height="16" rx="4" fill="${c}"/><text x="252" y="${y + 13}" font-size="13" fill="#20204a" font-weight="700">${v}%</text>`;
    const body = rows.map((r, i) => { const y = 28 + i * 64; return `<text x="16" y="${y + 6}" font-size="14" fill="#20204a" font-weight="900">${esc(r.t)}</text>${bar(y + 14, r.a, "#3b6fd8", "A")}${bar(y + 34, r.b, "#e07a22", "B")}`; }).join("");
    return `<svg viewBox="0 0 320 ${h}" role="img" data-a11y-say aria-label="賛成の割合の表。${esc(label)}${sizes ? `。Aは${sizes[0]}人・Bは${sizes[1]}人` : ""}"><rect width="320" height="${h}" fill="#f6f4ff"/><text x="16" y="18" font-size="12" fill="#4a4a70">賛成の割合（作り話の町）${sizes ? `　A ${sizes[0]}人・B ${sizes[1]}人` : ""}</text>${body}</svg>`;
  }
  const ROWS_WHY = "Polis は、どのグループも賛成が多い意見を「合意の意見」として見せる（compdemocracy.org）。";
  // 橋わたし（どちらも賛成が多い）を選ぶ・分かれた意見を選ぶ
  function rowsQ(want) {
    return (R, lv, fx) => {
      const br = ALLOPS.filter((o) => o.k === "br"), sp = ALLOPS.filter((o) => o.k !== "br");
      const j = () => ri(R, -5, 5), ak = want === "br" ? "br" : "sp";
      // fx：正解の意見の文が3つの中でいちばん長いのは3回に1回にする（2027-01-02 から。2026-12-22 game-fun：rows 43/90）
      const wantLong = fx ? R() < 1 / 3 : true;
      let rows;
      for (let tr = 0; tr < 40; tr++) {
        const b0 = br[ri(R, 0, br.length - 1)], s0 = sp[ri(R, 0, sp.length - 1)], l0 = LOW[ri(R, 0, LOW.length - 1)];
        rows = shuffle(R, [
          { t: b0.t, a: clamp(b0.a + j()), b: clamp(b0.b + j()), k: "br" },
          { t: s0.t, a: clamp(s0.a + j()), b: clamp(s0.b + j()), k: "sp" },
          { t: l0, a: ri(R, 10, 30), b: ri(R, 10, 30), k: "low" },
        ]);
        if (!fx) break;
        const a = rows.find((r) => r.k === ak).t.length, o = Math.max(...rows.filter((r) => r.k !== ak).map((r) => r.t.length));
        if ((a > o) === wantLong) break;
      }
      const ans = rows.find((r) => r.k === ak).t;
      return {
        type: "rows", media: "票の表", ask: want === "br" ? "どのグループも賛成が多い意見は？" : "グループで意見が分かれたのは？",
        q: want === "br" ? "町の話し合いの票。どのグループも賛成が多い「橋わたしの意見」をさがす。" : "町の話し合いの票。Aは賛成が多いのにBは反対が多い（またはその逆）意見をさがす。",
        svg: tableSvg(rows), opts: rows.map((r) => r.t), ans, grp: null, g2: [], ask2: "", gwhy: "",
        why: want === "br" ? `${ans}：どちらのグループも賛成が半分より多い。${ROWS_WHY}` : `${ans}：一方のグループだけ賛成が多い。Polis はこうした意見も「分かれた意見」として見せる。`,
        v: rows.map((r) => `${r.t}:${r.a}:${r.b}`).join("/"),
      };
    };
  }
  // この人は、どちらのグループに近い？（4つの意見の、多い答えとくらべる）
  function nearQ() {
    return (R) => {
      const th = THEMES[ri(R, 0, THEMES.length - 1)], ops = th.ops.filter((o) => o.k !== "br"), side = ri(R, 0, 2), nm = NAMES[ri(R, 0, NAMES.length - 1)];
      // side 0：Aと同じが3つ以上・2：Bと同じが3つ以上・1：2つずつ
      const nA = side === 0 ? ri(R, 3, 4) : side === 2 ? ri(R, 0, 1) : 2;
      const idx = shuffle(R, [0, 1, 2, 3]), votes = [];
      ops.forEach((o, i) => { const likeA = idx.indexOf(i) < nA, yes = likeA ? o.a >= 50 : o.b >= 50; votes.push(yes ? 0 : 1); });
      const lines = ops.map((o, i) => `${o.t}：${VOTE[votes[i]]}（A ${o.a >= 50 ? "賛成" : "反対"}が多い・B ${o.b >= 50 ? "賛成" : "反対"}が多い）`).join("\n");
      const ans = POS[side];
      return { type: "near", media: "意見マップ", ask: `${nm}は、マップのどこ？`, q: `${th.w}の話し合いで、${nm}の票：\n${lines}`, opts: POS.slice(), ans, grp: null, g2: [], ask2: "", gwhy: "", why: `Aの多い答えと同じ票が${nA}、Bの多い答えと同じ票が${4 - nA}。Polis は、票の似ている人をグループに分けてマップに置く（compdemocracy.org）。`, v: `${th.id}:${votes.join("")}:${nm}` };
    };
  }
  // 人数のちがうグループ：全体の賛成がいちばん多い意見と、どのグループも賛成しやすい意見（かけ算で見る）
  function gicQ(want) {
    return (R) => {
      let rows, nA, tries = 0, ok = false;
      const br = ALLOPS.filter((o) => o.k === "br"), sp = ALLOPS.filter((o) => o.k === "A"), bl = ALLOPS.filter((o) => o.k === "B");
      do {
        nA = ri(R, 14, 16) * 5;
        const X = { t: sp[ri(R, 0, sp.length - 1)].t, a: ri(R, 88, 95), b: ri(R, 8, 18), k: "big" };
        const Y = { t: br[ri(R, 0, br.length - 1)].t, a: ri(R, 60, 68), b: ri(R, 60, 68), k: "br" };
        const Z = { t: bl[ri(R, 0, bl.length - 1)].t, a: ri(R, 15, 30), b: ri(R, 70, 85), k: "b" };
        rows = [X, Y, Z]; tries++;
        const all = (r) => (r.a * nA + r.b * (100 - nA)) / 100, pr = (r) => r.a * r.b;
        ok = all(X) >= all(Y) + 3 && all(Y) > all(Z) && pr(Y) > pr(X) && pr(Y) > pr(Z);
      } while (!ok && tries < 60);
      if (!ok) return null;
      rows = shuffle(R, rows);
      const sizes = [nA, 100 - nA], all = (r) => Math.round((r.a * sizes[0] + r.b * sizes[1]) / 100);
      const X = rows.find((r) => r.k === "big"), Y = rows.find((r) => r.k === "br");
      const Z = rows.find((r) => r.k === "b"), wantSm = want === "sm", wantBr = want === "br", ans = wantSm ? Z.t : wantBr ? Y.t : X.t;
      return {
        type: "gic", media: "人数のちがうグループ", svg: tableSvg(rows, sizes),
        ask: wantSm ? "全体では半分に届かないが、Bは半分より賛成する意見は？" : wantBr ? "どのグループも賛成しやすい意見は？" : "町全体で賛成がいちばん多い意見は？",
        q: wantSm ? `Aは${sizes[0]}人、Bは${sizes[1]}人。町全体の賛成は半分に届かないのに、人数の少ないBでは半分より多く賛成する意見は？` : wantBr ? `Aは${sizes[0]}人、Bは${sizes[1]}人。Polis のように、どのグループも賛成しやすい意見をさがす。` : `Aは${sizes[0]}人、Bは${sizes[1]}人。町全体で数えると、賛成がいちばん多い意見は？`,
        opts: rows.map((r) => r.t), ans, grp: "tasu", g2: G3.slice(),
        ask2: wantBr || wantSm ? "グループごとに見るのは、何をふせぐため？" : "全体の数だけで決めると、起きやすいことは？",
        gwhy: "Polis のグループの合意は、どのグループの賛成も合わせて見る。人数の多いグループだけで決まらないようにするため（compdemocracy.org）。",
        why: `町全体の賛成：${rows.map((r) => `${r.t} 約${all(r)}%`).join("・")}。${wantSm ? `${Z.t}は、Bで${Z.b}%と半分より多いが、人数の多いAで${Z.a}%と少ないので、全体は半分に届かない。` : wantBr ? `${Y.t}は、AもBも半分より多い。` : `${X.t}は、人数の多いAの賛成で全体が多くなった。Bは反対が多い。`}`,
        v: `${nA}:` + rows.map((r) => `${r.t}:${r.a}:${r.b}`).join("/"),
      };
    };
  }

  // id：種類、lv：難しさ、name：帳に出す名前、look：1回目のヒント、key：2回目のヒント、why：説明、src：出典、make：問題を作る
  const K = (id, lv, src, name, look, key, why, make) => ({ id, lv, src: [].concat(src), name, look, key, why, make });
  const HARD_ADD = "2026-12-28";
  const KEY_W = "Polis は意見と賛成・反対、二次投票は持ち点、多数決は1人1票。";
  const KEY_C = "n票は n×n 点。3票なら 3×3＝9点。";
  const KEY_R = "Aの帯もBの帯も、半分（50%）より長い意見をさがします。";
  const KEY_S = "一方の帯は長く、もう一方は短い意見をさがします。";
  const KEY_N = "Aの多い答えと同じ票を数えます。3つ以上ならAに近い。";
  const KEY_G = "全体の数は人数の多いAに引っぱられます。Bの帯も見ます。";
  const KINDS = [
    // ---- やさしい ----
    K("w-polis", 0, "polis", "どのしくみ？：意見マップ", "意見を書く・賛成反対を押す話？", KEY_W, W_WHY[0], whichQ(0)),
    K("w-qv", 0, "qv", "どのしくみ？：二次投票", "持ち点・票の重ね方の話？", KEY_W, W_WHY[1], whichQ(1)),
    K("w-maj", 0, "qv", "どのしくみ？：多数決", "1人1票の話？", KEY_W, W_WHY[2], whichQ(2)),
    K("q-cost", 0, "qv", "二次投票の点", "票の数を2回かけます。", KEY_C, W_WHY[1], costQ()),
    K("j-rei", 0, ["vtw", "colo"], "使われた例", "台湾は市民と政府の話し合い、コロラド州は予算。", "vTaiwan で Polis を初めて使ったのは2015年の配車サービス。コロラド州は2019年に法案の順番を決めた。", "vTaiwan は市民と政府が話し合うしくみで、2015年8月の配車サービス（Uber）のきまりで Polis を初めて使った。コロラド州下院の民主党の会派（41人）は2019年、予算の法案の順番を二次投票で調べた。", jireiQ()),
    // ---- ふつう ----
    K("r-br", 1, ["polis", "grp"], "橋わたしの意見", "AもBも、帯が長い意見は？", KEY_R, ROWS_WHY, rowsQ("br")),
    K("r-sp", 1, ["polis", "grp"], "分かれた意見", "Aの帯とBの帯の長さがちがう意見は？", KEY_S, ROWS_WHY, rowsQ("sp")),
    K("q-max", 1, "qv", "持ち点で入れられる票", "n×n が持ち点より大きくならない n は？", KEY_C, W_WHY[1], maxQ()),
    K("n-near", 1, "grp", "マップのどこ？", "Aの多い答えと同じ票はいくつ？", KEY_N, "Polis は、票の似ている人をグループに分けてマップに置く（compdemocracy.org）。", nearQ()),
    // ---- むずかしい ----
    K("g-br", 2, ["polis", "grp"], "人数がちがっても橋わたし", "Bの帯も半分より長い意見は？", KEY_G, "", gicQ("br")),
    K("g-all", 2, ["polis", "grp"], "全体の多数と橋わたし", "人数の多いAの帯が長い意見は？", KEY_G, "", gicQ("all")),
    K("q-left", 2, "qv", "残りの持ち点", "2つの話題の点をそれぞれ出して、足します。", KEY_C, "", leftQ()),
    K("q-fit", 2, "qv", "持ち点におさめる", "答えごとに、点を足します。", KEY_C, "", fitQ()),
    // 2026-12-28 から出る（since）。ページの表・決まりの問い方を変えただけで、新しい事実は足していない
    { ...K("g-sm", 2, ["polis", "grp"], "人数の少ないグループの賛成", "Bは半分より賛成、全体は半分に届かない意見は？", KEY_G, "", gicQ("sm")), since: HARD_ADD },
    { ...K("q-three", 2, "qv", "3つ目に入れられる票", "2つに入れた点を引いて、のこりで何票か。", KEY_C, "", threeQ()), since: HARD_ADD },
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv, date) => KINDS.filter((k) => k.lv === lv && (!date || !k.since || k.since <= date)).map((k) => k.id);
  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end
  // 1問を作る。tag は「種類|種」（例 "w-qv|2026-12-01:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv, ngFix(tag));
    if (!p) return null;
    const src = p.src2 ? [SRC[p.src2]] : k.src.map((s) => SRC[s]);
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, ...p, src };
  }
  // 同じ問題かを見分ける鍵（種類・言い方・選び肢の組・2段目）
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}:${P.ask2}:${P.v}`;
  // part:hardPick:begin（shared-workflows の template/parts/data/hardPick.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function hardPick(date, pool, extra, n) { const ord = (a) => a.slice().sort((x, y) => seedOf("hard-order:" + x) - seedOf("hard-order:" + y)), p = ord(pool), e = ord(extra || []); while (p.length < 2 * n && e.length) p.push(e.shift()); const s = (Math.floor(Date.parse(date) / 864e5) * n) % p.length; return Array.from({ length: Math.min(n, p.length) }, (_, i) => p[(s + i) % p.length]); }
  // part:hardPick:end
  // 2026-12-28 から上級の種類は前の日と重ならないよう回して選ぶ（上級が前の日と同じ種類 63%。5種類から3つをでたらめに選ぶと6割重なる）。
  // 足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほかから選ぶ。過去の日の問題は変えない
  const HARD_ROT_FROM = "2026-12-28";
  const hardWin = (date) => hardPick(date, kindsOf(2, date), kindsOf(1, date), 3);
  // 今日の5問（やさしい2・ふつう2・むずかしい1）。種類は重ねない
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0, date), 2), n = pickN(R, kindsOf(1, date), 2), h = pickN(R, date >= HARD_ROT_FROM ? kindsOf(2, date).filter((x) => !hardWin(date).includes(x)) : kindsOf(2, date), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  // 上級の3問（むずかしいだけ・今日の5問のむずかしいとは別の種類）
  function hardTags(date) {
    if (date >= HARD_ROT_FROM) return hardWin(date).map((id, i) => `${id}|${date}:h${i}`);
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2, date).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }
  // 今日の話し合いのお題（だれでも同じ）
  const themeOf = (date) => THEME_DAY[seedOf("theme:" + date) % THEME_DAY.length];
  const IKM = { KINDS, BY, GROUPS, G3, LV, SRC, THEMES, THEME_BY, VOTE, VMK, POS, GA, GB, METHODS, FACTS, JIREI, LOW, sideOf, posOf, posName, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, themeOf, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = IKM; else root.IKM = IKM;
})(typeof self !== "undefined" ? self : this);
