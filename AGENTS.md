# AGENTS.md

みんなの意見マップ：デジタル民主主義を体験する学習ゲーム。架空の町の話し合いで5つの意見に賛成・反対・パスを押し、意見マップで自分の位置と、どのグループも賛成が多い「橋わたしの意見」を見る（Polis のしくみ。正解の無い問い）。続けて、票の表から橋わたしの意見・分かれた意見をさがす・マップのどこか・人数のちがうグループ・二次投票の持ち点・どのしくみか・使われた例（vTaiwan・コロラド州）の問題を1日5問（正解がある）。`index.html` と `data.js`（問題の種類と話し合いのお題）を GitHub Pages で公開する。

## 準備（最初に一度）

```bash
bash scripts/setup.sh   # Node.js（版は .nvmrc）を確かめ、検査の依存とブラウザを入れる。何度実行してもよい
```

Claude Code のクラウドセッションでは `.claude/settings.json` のフックが自動で実行する。

## push する前の確認

```bash
node qa/run.mjs   # 問題（15種類×3000問：答えを別に書いた決め方で確かめる）・町の話し合いの進み方・今日の回と上級（3年分）・とことん・通しで遊ぶ・続きから・復習・幅320px・PWA・引き継ぎ・見やすさ（CI の QA と同じ）
```

## このリポジトリの決まり

- しくみの説明は The Computational Democracy Project の「Polis」「Opinion groups」「2014 vTaiwan」と、RadicalxChange の「Quadratic Voting」「Quadratic Voting in Colorado」に書いてあることだけ（2026-11-30 に読んだ。調べた要点と引用は共有フォルダ `games/iken-map-research.md`）。新しいしくみ・例を足すときは、一次資料を1つずつ読んでから `data.js` と `qa/run.mjs` の別に書いた表（`TSRC`・`TJIREI`・`TWHICH`）の両方に足す。
- 町・グループ・賛成の割合は作り話。実在の町・人・政党・政治家・争点を出さない（選挙のしくみ senkyo-shikumi と同じく中立）。遊び方・「このゲームについて」・README に「作り話」「短く言いかえ」「正解はありません」を書く（QA が見る）。
- 町の話し合いには正解を出さない（意見に正解は無い）。話し合いの票は自信をかける・復習・★に入れない。どのお題も意見5つ＝橋わたし1（A・Bとも7割以上）・Aだけ2・Bだけ2（QA が見る）。
- 2段目：むずかしい問題（`g-*` は「人数の多いグループだけで決まる」をふせぐ・`q-left`・`q-fit` は「思いの強さが票に出ない」）。
- 今日の回（話し合い5つ＋やさしい2・ふつう2・むずかしい1）・上級（むずかしい3）・話し合いのお題は日本時間の日付の種で決まり、だれでも同じ。`Math.random()` は練習・とことんの種だけ。`KINDS`・`THEMES`・`THEME_DAY`・文の表は最後に足すだけ（QA の `PIN` が第1回を見る）。`data.js` を変える PR は自動ではマージされない（`hold_paths`）。
- ★はまちがい＋ヒントの数（0で★3・1で★2・2以上で★1）。上級はヒントなし。時間制限なし。
- 好きなだけ遊べる：チケット・ライフ・回数制限・🔒で開くモードを入れない（shared-workflows `routines/game-dev.md` F1〜F7。QA が見る）。練習の話し合いは何度でも。
- 記録 `ikm-v1`・文字 `ikm-fs`・復習 `ikm-depth`。`depth.js`・`qa/depth-check.mjs`・見やすさ（`<!-- a11y:begin -->`〜`end`・`qa/a11y.mjs`）・引き継ぎ（`transfer.js`・`qa/transfer-check.mjs`）は shared-workflows `template/` の写しで、ここでは直さない。
- 画面の土台は 夢の機械、入る？（yume-kikai）から写した。写し元の言葉が残っていないかを QA が見る。
- 共有は遊ぶ人が押したときに開くリンクだけ。シェアの文に問題・答えを出さない（話し合いのマップの位置は正解の無い答えなので出す）。外へ通信しない（CSP の `connect-src 'self'` を広げない）。
- PWA：画面のファイルを足したら `sw.js` の `SHELL` にも足し、中身を大きく変えたら `CACHE` の版を上げる。アイコンは `node tools/make-icons.cjs`、`og.png` は `node tools/make-og.cjs`。
- 公開リポジトリなので、個人情報・鍵を入れない。

## 公開

- GitHub Pages は `main` のルート（`/`）を公開する。PR の QA と Secret scan が ✅ になると `automerge.yml` が自動でマージする。止めたいときは下書きにするか、ラベル「自動マージしない」を付ける。
- `sw.js`・`manifest.webmanifest`・`data.js` を変える PR は自動ではマージされない（`hold_paths`）。CodeRabbit のレビューを読み、手でマージする直前に今の head へのレビューを読み直す。CodeRabbit は PR に `@coderabbitai review` とコメントして頼む。

## 共通のきまり

- PR の作り方・マージの仕方は satou-aaaaa/shared-workflows の `routines/pr.md`、全体のきまりは `routines/common.md` に従う。
- CI の部品は shared-workflows の共通部品を呼ぶ。リポジトリ側の .github/workflows には呼び出しと設定値だけを書く。
- Claude 以外の AI・人が作業するときは、shared-workflows の `routines/tool-map.md` と `routines/without-claude.md` を読む。
- 2026-12-28 から上級の種類は前の日と重ならないよう回して選ぶ（`hardPick`。上級が4種類では必ず重なるので、2026-12-28 から g-sm・q-three を足して6種類にした（ページの表と決まりの問い方を変えただけで新しい事実は無い）。今日のむずかしい1問は上級の3種類のほかから選ぶ）。それより前の日の問題は変えない。QA が3年分で見る。
