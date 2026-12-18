# 項目を書く人向けのガイド

1 項目を足すときの手順と決めごと。迷ったら見本 4 件(`dissolve`・`fresnel-rim`・`dolly-zoom`・`pendulum-wave`)を写し台にする。
P1 で書く 40 件の割り振りは [`docs/plans/p1-items.md`](plans/p1-items.md)。

## 0. 1 項目 = 1 フォルダ(フォルダを足すだけで登録される)

```
src/items/<id>/item.ts     一覧・検索・カードに出す項目(最初に全件を読み込む。短く保つ)
src/items/<id>/notes.ts    詳細を開いたときだけ読み込む文章と作り方の説明(コードは書かない)
src/items/<id>/demo.ts     デモ(舞台を組み、update(t, on) を返す)
src/items/<id>/three.ts    Three.js の作り方(デモが実際に使う。タブにはこのファイルをそのまま載せる)
shaders/<id>.glsl          GLSL(タブにそのまま載せる)
shaders/<id>.hlsl          HLSL(タブにそのまま載せる。// @verify 行で dxc のプロファイルと入口を書く)
houdini/<id>/snippet.vex   Houdini のコード(VEX。Python なら snippet.py)。タブにそのまま載せる
houdini/<id>/build.py      ノードを組んで cook し、確かめる(run(here) を持つ)
public/posters/<id>.webp   代表コマ(npm run posters で書き出す。手で作らない)
```

- **フォルダ名 = id**。一覧・登録・デモ・作り方のコードは、この決まった場所から自動で拾う(`import.meta.glob`)。
- **共有のファイルは編集しない**: `src/data/index.ts`・`src/demos/index.ts`・`src/data/categories.ts`・`src/data/vocab.ts`・`src/kit/*`・`src/main.ts`・`src/ui/*`・`src/viewer/*`・検証スクリプト。何人で同時に書いても、自分のフォルダとファイルだけを足すので衝突しない。
  - 共有の部品(小道具・素材・語彙)が足りないときは、自分の `src/items/<id>/` の中に作り、統合のときに共通化を相談する。
- 作り方のコードは、詳細を開いたときにそのファイルを読み込んで載せる。**コードを notes.ts に貼らない**(貼ると verify:data が `method-code-inline` で落とす)。

## 1. 最初に決めること

| 決めること | 書く場所 | 注意 |
|---|---|---|
| id(小文字英数字とハイフン) | フォルダ名・全ファイル名 | 後から変えない(お気に入りの保存に使う)。p1-items.md の id を使う |
| 種類と分類 | `item.ts` の `kind`・`cat` | 分類は `src/data/categories.ts` の 14 個から。種類と分類の組が合わないと verify:data が落とす |
| 並び順 | `item.ts` の `order` | 同じ分類の中で重ならない数(p1-items.md に割り当て済み。既存の見本は 1) |
| 比較の 2 状態 | `compare.off` / `compare.on` | off は「この技法を使わない普通のやり方」。デモの `update(t, on)` の `on` で切り替える |
| ループ秒数 | `loop` | デモは 0〜loop で 1 周し、頭と尻の絵が一致するようにする |
| 代表コマ | デモの `still` | 一覧のサムネイル・動きを減らす設定・検証で使う。技法がいちばん分かる瞬間 |

## 2. データ(`item.ts` と `notes.ts`)

型は `src/data/types.ts`(`ItemMeta` と `ItemNotes`)。

```ts
// src/items/<id>/item.ts
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = { id: "<id>", cat: "...", kind: "shader", order: 10, title: "...", summary: "...", loop: 6,
  uses: [...], impressions: [...], compare: { off: "...", on: "..." }, values: [...] };
export default meta;

// src/items/<id>/notes.ts
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = { lookFor: "...", caution: "...", tips: ["...", "..."], methods: {
  three: { lang: "ts", notes: "...", verified: true },
  glsl: { lang: "glsl", notes: "...", verified: true },
  hlsl: { lang: "hlsl", notes: "...", verified: true },
  houdini: { lang: "vex", steps: ["..."], notes: "...", verified: true }, // Python なら lang: "python"(snippet.py を載せる)
} };
export default notes;
```

- **文章は自作の日本語**。参考サイトの文章・言い回し・語彙・題材・小道具は使わない。
- `item.ts` は一覧で全件を読み込むので、**長い文章は notes.ts へ**。`summary` は 30 字以上 2 文程度。検索は item.ts の項目(題名・別名・説明・分類・数値チップ・用途・印象)だけを見る。
- `lookFor`: デモのどこを見ると分かるか。`caution`: 使うときの落とし穴。`tips`: 真似するときのポイント(2 つ以上)。
- `values`: 数値チップ。画角・時間・イージング・uniform の値など、**デモと一致する数**だけ。
- `uses`(用途)・`impressions`(印象)は `src/data/vocab.ts` の語彙から。
- **事実は確かめたものだけ書く**。パラメータ名・関数名・ノード名は、検証スクリプトで実際に動かしたものに限る。確かめていない手順は任意の作り方(Unreal・Unity など)に `verified: false` で書く(任意 3 種の短いコードだけは notes.ts の `code` に書いてよい)。
- `related` は、すでにある項目か、自分が書く項目だけにする(まだない項目を書くと verify:data が `related-missing` で落ちる)。

## 3. デモ(`demo.ts`)と Three.js の作り方(`three.ts`)

- `three.ts` は**技法の芯だけ**を `three` だけに依存して書く(読む人がそのまま持ち出せる形)。GLSL は `import source from "../../../shaders/<id>.glsl?raw"` で読む。デモはそれを呼び、舞台・小道具・HUD を足す。
- デモの約束(`src/demos/types.ts`。import は `../../demos/types`、キットは `../../kit/...`):
  - `id` はフォルダ名と同じにする(違うと詳細を開いたときにエラー)。
  - `setup(S)` で舞台を組む。`S.studio({...})` を 1 回呼ぶ(光・影・床・霧が揃う)。小道具は `S.props`、素材は `S.mat`。
  - `update(t, on)` は **t と on だけ**で絵を決める。`Math.random()`・`Date.now()`・前のフレームの状態は使わない(乱数は `kit/math.ts` の `rng(seed)`)。
  - カメラは `S.camera.position`・`S.camera.fov` と `S.target`(見る点)を決めるだけ。`lookAt` とラボの補正はビューアが行う。
  - `select` で主役の物を返すと、DCC の選択のように橙の輪郭線で縁取られる(見た目だけ。1〜数個に絞る。`discard` で穴が開く物は型が穴を反映しないので、穴の開かない物を選ぶ)。
  - `hud(t, on)` で左上の札と左下の数値を返す。数値(`lines`)は `名前 値` を ` · ` で区切る(例: `FOV 35.3° · DIST 3.62`)。ビューアが「名前 | 値」の情報欄に並べる。
  - `uniforms` でラボに出す uniform を返す(シェーダー項目)。
  - シーンの外で作った破棄が要る物(描画先・テクスチャ)は `S.track(x)` に登録する(シーンの中の物はビューアが破棄する)。
- 質感を揃える: 色は `PALETTE`(`kit/materials.ts`)の札から。差し色は 1 項目につき 1 色を強く使う。小道具は単純な形の組み合わせ。

## 4. GLSL(`shaders/<id>.glsl`)

- 1 ファイルに `//== vertex ==` と `//== fragment ==` の見出しを置く(`kit/glsl.ts` の `splitStages` が 2 段に分ける)。見出しより前のコメントは両方の先頭に付く。
- **シェーダー項目**: デモが `ShaderMaterial` にこのソースをそのまま渡す。光と霧の uniform(`uLightDir`・`uLightColor`・`uSkyColor`・`uGroundColor`・`uFogColor`・`uFogNear`・`uFogFar`)を宣言し、デモで `studio.bind(material)` すると舞台と同じ値になる。
- **モーション項目**: その動きを頂点シェーダーやポスト処理で再現する短い例にする。デモでは使わないので、verify:render が最小の舞台(ハーネス)で描く。
  - `// @harness geometry=boxes`(箱の列)・`// @harness geometry=plane segments=220`(横に分割した帯)または `// @harness geometry=sphere radius=0.09 instances=12`(球のインスタンス描画)
  - `uniform float uTime;` は秒が入る。ほかの uniform は `uniform float uLoop; // @default 6` のように既定値を書く(vec3 は `0,0.8,0`)。
  - 時間を進めると絵が変わらないと落ちる。

## 5. HLSL(`shaders/<id>.hlsl`)

- エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)で、GLSL と同じ計算を書く。
- ファイルの先頭に、コンパイルする入口ごとに `// @verify <プロファイル> <入口>` を書く(例: `// @verify vs_6_0 VSMain`)。
- 警告もエラー扱い(`-WX`)。dxc 10.0.22621 は BOM のない UTF-8 の日本語コメントを読めないので、検証は BOM を付けた写しで行う(ファイルは BOM なしのままでよい)。

## 6. Houdini(`houdini/<id>/`)

- `snippet.vex`(ラングルに貼るコード)か `snippet.py`(ノードやパラメータを組む関数)をタブに載せる。notes.ts の `houdini.lang` で `vex` / `python` を決める。
- `build.py` は `run(here)` を持ち、`snippet.*` を読み込んでノードを組み、**cook して結果を確かめる**(属性ができたか・値が期待どおりか)。失敗なら `assert` で落とす。戻り値は確かめた内容の短い文の配列(verify:houdini がそのまま出す)。
- 手順(`steps`)には、build.py で実際に使ったノードとパラメータだけを書く。

## 7. 自分の項目だけを確かめる(`--only`)

検証とポスターの書き出しは全項目を自動で拾う。`--only=<id>,<id>`(カンマ区切り)で自分の項目だけを回せる。

```sh
npm run verify:data -- --only=toon-ramp,wrap-lighting       # 文章・語彙・ファイルの有無(id の重複・関連先は全件を見て判断)
npm run verify:render -- --only=toon-ramp,wrap-lighting     # デモと GLSL(--verbose で輝度の数値も出る)
npm run verify:hlsl -- --only=toon-ramp,wrap-lighting
npm run verify:houdini -- --only=toon-ramp,wrap-lighting
npm run posters -- --only=toon-ramp,wrap-lighting           # public/posters/<id>.webp を書き出す
npm run dev -- --port <自分のポート>                           # 画面で確かめる(ラボの端の値・比較・舞台裏)
```

- `--only` に登録されていない id(フォルダ名の打ち間違い・item.ts がない)を書くと、どのスクリプトも失敗として知らせる。
- 最後に `npm run lint && npm run typecheck && npm run build` を通す(全体を見るので、他の担当の途中の項目で落ちたら、その担当に知らせる)。
- **並行作業の注意**: dev サーバーのポートは担当ごとに分ける(例: A=5191・B=5192・C=5193・D=5194)。`public/posters/` は自分の id のファイルだけを書き出す(`--only` を付けずに `npm run posters` を回すと他の担当の代表コマも書き直す)。commit は自分のフォルダ・ファイルだけを含める。

## 8. 書くときの注意(よくある失敗)

- 比較の off/on でカメラの道筋が変わる項目は、舞台裏の通り道も変わる(ビューアが自動で描き直す)。
- ラボの「画角」はカメラを前後に動かして被写体の大きさを保つ。カメラの位置そのものを見せたい項目では、HUD の数値がラボの補正前か後かを `lines` の書き方で分かるようにする。
- 文章に数値を書いたら、`values`・デモ・作り方の数値と食い違っていないか見直す。
- 画面効果の項目は、小さな舞台を `S.track` した描画先へ `update` の中で描き、その絵に GLSL を掛けた板を置く(p1-items.md の注意を参照)。
