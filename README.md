# シェーダー・3Dモーション図鑑(ShaderMotionEncyclopedia)

制作中に引く参考資料。シェーダーの表現と 3D の動き・カメラワークを、**時間 t だけで決まる動くデモ**と、**現場で使う 4 つの作り方(Three.js・GLSL・HLSL・Houdini)**で引ける静的サイトです。必須 4 種の作り方は、ヘッドレス Chrome・dxc・hython で実際に動かして確かめたものだけを載せています。

- 設計: [`ShaderMotionEncyclopedia_DESIGN.md`](ShaderMotionEncyclopedia_DESIGN.md)・計画: [`docs/plans/2026-11-26-p0.md`](docs/plans/2026-11-26-p0.md)
- 項目の書き方: [`docs/authoring.md`](docs/authoring.md)
- 状態: **608 件**(シェーダー 341・モーション 267、一覧の 14 分類)。必須 4 種(three・glsl・hlsl・houdini)は検証スクリプト(verify:render・verify:hlsl・verify:houdini)で確認したものだけを載せている。Houdini は 7 件(balance-recovery-strategies・cellular-automata・csg-subtraction・displacement-mapping・langtons-ant-turmite・mode-change-salience・skeleton-loading)が、cook までは通るが値の確認が通っておらず `verified: false`(verify:data が指摘する)。公開: Cloudflare Pages。
- 既知の未解決: モーション項目 19 件(blendshape-wrinkle・blinds-wipe・curtain-open-reveal・flock-boids・lattice-ffd・particle-assemble・ping-pong-palindrome-loop・plane-wipe・radial-wipe-mask・rope-sag-catenary・scale-pop-in・shape-morph・slice-reveal・spiral-wipe・stretch-smear・swarm-orbit-particles・trail-ribbon・vortex-particles・zoom-reveal-mask)は、verify:render の「GLSL のハーネスで時間を進めても絵が変わらない」で落ちる(GLSL はコンパイルできるが、時間を uTime で受けず、デモから渡す uniform で動かしているため)。デモ本体と他の検査は通る。直すときは `// @harness` を足し、時間を `uTime` から計算する形にする(docs/authoring.md §4)。

## 起動

```sh
npm install
npm run dev -- --port 5181     # http://localhost:5181/
npm run build                  # dist/ に静的ファイル(相対パスなので、どこに置いても動く)
npm run preview
```

必要なもの: Node 22 以上。検証には Google Chrome・Windows SDK 10.0.22621 の `dxc.exe`・Houdini 22.0 の `hython.exe`(パスは環境変数 `CHROME_PATH`・`DXC_PATH`・`HYTHON_PATH` で変えられる)。

## 検証

| コマンド                             | 何を確かめるか                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint` / `npm run typecheck` | ESLint(`innerHTML` の禁止を含む)・TypeScript(strict)                                                                                                                                                                                                                                                                                                                        |
| `npm run verify:data`                | 先に**失敗フィクスチャ**(`scripts/fixtures/bad-items.ts`)が狙ったエラーで落ちることを確かめ、次に本物のデータ: 必須項目・語彙・id の一意・関連先・必須 4 種の `verified: true`・検証用ファイルの実在と**載せたコードとの一致**                                                                                                                                              |
| `npm run verify:render`              | ヘッドレス Chrome で全デモを描く: 例外 0・シェーダーのエラー 0・代表コマが真っ黒/真っ白でない(輝度の分散)。カメラ視点 on/off・並べる+左右比較・ラボの最小/最大。同じ t で同じ絵・舞台裏を回しても撮影の絵が変わらない・破棄の後に GL の資源が残らない。モーション項目の GLSL は最小の舞台で描き、時間で絵が変わること。先にわざと壊したシェーダーが検出されることも確かめる |
| `npm run verify:hlsl`                | `shaders/*.hlsl` を dxc でコンパイル(各ファイルの `// @verify <プロファイル> <入口>` ごと、警告もエラー扱い)。壊した HLSL が失敗することも先に確かめる                                                                                                                                                                                                                      |
| `npm run verify:houdini`             | `houdini/<id>/build.py` を hython で実行(ノードを組んで cook し、属性と値を確かめる)。壊した VEX が失敗することも先に確かめる                                                                                                                                                                                                                                               |
| `npm run verify:ux`                  | 本物の画面で Review Focus 1〜4(WebGL なし・舞台裏のドラッグ・ラボの端の値とリセット・開閉で資源が残らない)と、390/1200/1900px × ダーク/ライト・動きを減らす設定のスクリーンショット(`.verify/ux/`)。`--url http://localhost:5181` で起動中のサーバーを使える                                                                                                                |
| `npm run posters`                    | 代表コマを `public/posters/<id>.webp` に書き出す(一覧のカードと WebGL なしの静止画に使う)。**デモを変えたら必ず書き出し直す**                                                                                                                                                                                                                                               |

まとめて: `npm run lint && npm run typecheck && npm run verify:data && npm run build && npm run verify:render && npm run verify:hlsl && npm run verify:houdini`

## 項目の足し方(要点)

**1 項目 = 1 フォルダ**。フォルダとファイルを足すだけで自動で登録される(一覧・index・分類ごとの配列などの共有ファイルは編集しない)。詳しくは [`docs/authoring.md`](docs/authoring.md)、P1 の割り振りは [`docs/plans/p1-items.md`](docs/plans/p1-items.md)。

```
src/items/<id>/item.ts          一覧・検索・カードに出す項目(最初に全件を読み込む。短く保つ)
src/items/<id>/notes.ts         詳細を開いたときだけ読み込む文章と作り方の説明(コードは書かない)
src/items/<id>/demo.ts          デモ(舞台を組み、update(t, on) を返す。詳細を開いたときだけ読み込む)
src/items/<id>/three.ts         Three.js の作り方(デモが実際に使う。タブにもこのファイルを載せる)
shaders/<id>.glsl               GLSL(シェーダー項目はデモが使う。モーション項目は最小の舞台で検証)
shaders/<id>.hlsl               HLSL(// @verify 行で dxc のプロファイルと入口を書く)
houdini/<id>/snippet.vex|.py    Houdini のコード(タブに載せる)
houdini/<id>/build.py           ノードを組んで cook し、確かめる(run(here) を持つ)
```

作り方のコード(three.ts・GLSL・HLSL・Houdini)は、詳細を開いたときに上の決まった場所から読み込んで載せる(一覧の JS には入らない)。

1. 上のファイルを作る(既存の 4 件を写し台にする)。
2. `npm run verify:data -- --only=<id>`(語彙の打ち間違い・ファイルの不足をここで止める)。
3. `npm run verify:render -- --only=<id>`・`npm run verify:hlsl -- --only=<id>`・`npm run verify:houdini -- --only=<id>`。
4. `npm run posters -- --only=<id>`、`npm run dev` で見た目を確かめる。

## 見た目(ノードグラフ/DCC のビューポート風)

3 通りの見た目(製図・ノード・ASCII)を比べた結果、**ノード**に決めた(参考サイトと似すぎない固有の見た目にするため)。比較用の切り替えの仕組みはすべて外してある。

| 場所 | 見た目 |
|---|---|
| 地・パネル | 点の格子の地。パネルは色の帯の見出しとソケットを持つノード(`data-node` の種類で色が変わる) |
| ワイヤー | 同じ列のパネルを上から順に、左の余白でベジェのワイヤーがつなぐ(`src/ui/wires.ts`。流れる動きは動きを減らす設定で止まる) |
| 作り方 | Three.js・GLSL・HLSL・Houdini の 4 ノードの連なり(任意 3 種は薄く) |
| 3D の舞台 | DCC のビューポートのような灰色の背景・床の格子・X(赤)/Z(緑)の軸の線・**主役の物の選択の輪郭線**(橙)。舞台裏の錐台は橙、通り道は水色の点線と進む向きの矢印 |
| HUD | 左上に視点の見出し(`CAMERA · PERSP` / `ORBIT · PERSP`)、左下に「名前 | 値」の情報欄、右上にカメラの向きで回る X/Y/Z の軸のギズモ |

- 色の札は `src/styles.css` の先頭(ダーク/ライト)、パネル・ワイヤー・HUD の見た目は `src/node.css`、舞台の色は `src/kit/theme.ts` の `STAGE`。
- 選択の輪郭線: デモが `select` で主役の物を返すと、その物だけを白で描いた型(`Post.maskRT`)の縁を仕上げで縁取る。絵の中身・動き・時間 t の決定性は変えない。

## 構成

```
src/
  main.ts                 入口(枠・ハッシュのルーター・ホーム/一覧・詳細の開閉)
  styles.css              土台のレイアウトと色の札(既定はダーク)
  node.css                見た目(ノードのパネル・ワイヤー・HUD)
  data/                   型・語彙・分類・登録(index.ts が items/ を自動で拾う)・ファイルの置き場所(files.ts)・検証(validate.ts)
  kit/                    自作の共通キット
    math.ts               イージング・3 次ベジェ・ばね(解析解)・キーフレーム・固定シードの乱数・ノイズ
    studio.ts             舞台: キーライト(影)・溜まり光・環境光・逆光・床・霧・環境マップ。ShaderMaterial へ同じ光と霧を渡す bind()
    materials.ts          素材と色の札(陶器・つや消し・樹脂・金属・鏡面・ゴム・発光・線)
    props.ts              小道具(台座・マネキン・柱・角丸の箱・門形の枠・立ち位置の印)
    post.ts               仕上げ: ボケ・ブルーム・露出・トーンマッピング・色調・色収差・選択の輪郭線・周辺減光・グレイン
    theme.ts              舞台の色(背景・床の格子・軸・舞台裏・輪郭線)
    hud.ts / glsl.ts      HUD の数値の書式 / GLSL の 2 段への分割
  items/<id>/             1 項目 = 1 フォルダ(item.ts・notes.ts・demo.ts・three.ts)
  demos/                  デモの約束(types.ts)と遅延読み込み(index.ts)
  viewer/                 ビューア(3 視点・比較・再生・ラボ・舞台裏・破棄)
  ui/                     一覧・詳細・サイドバー・検索・関連サイト・キー・コードの色分け・ワイヤー
  verify/main.ts          verify:render 用のページ(verify.html。本番のビルドには入らない)
shaders/  houdini/  scripts/  public/posters/
```

## 決めごと

- **参考サイトのコード・文章・デモ・サムネイル・3D 素材・分類の語彙は写さない**。構造(画面の構成・機能)だけを参考にし、実装・文章・小道具はすべて自作。
- デモは**時間 t と比較の状態だけで絵が決まる**(乱数は固定シード)。だからコマ送り・シーク・比較・サムネイルが同じ絵になる。
- UI の文字は `textContent` で入れる(`innerHTML` は ESLint で禁止)。
- 必須 4 種は全件 `verified: true` を検証スクリプトで裏付ける。任意 3 種(Blender・Unreal・Unity)は `verified: false` なら画面に「未検証」と出す。
- `prefers-reduced-motion` では自動再生しない(代表コマで止める)。WebGL 2 が使えなければ静止画と説明に切り替える。
- お気に入り・テーマは `localStorage`(読み書きは try/catch)。

## ライセンス

[PolyForm Noncommercial License 1.0.0](LICENSE) です。**個人・研究・教育・非営利の利用は無料**で、自由に使えます。**営利目的の利用(会社の業務での利用、有償の製品・サービスへの組み込みなど)は許可されていません**。

- 著作権者: 松浦真聖 (Matsuura Manato)。表示事項は [NOTICE](NOTICE) にあります。再配布するときは、`LICENSE` と `NOTICE` を一緒に渡してください。
- 第三者の著作物(依存パッケージなど)は、それぞれのライセンスに従います。
- この節は条文の要約です。**条文(LICENSE)が優先します**。

English: licensed under the PolyForm Noncommercial License 1.0.0. Noncommercial use is free; commercial use requires a separate license (open an issue labeled `commercial`).
