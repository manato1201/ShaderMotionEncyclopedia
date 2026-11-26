# 項目を書く人向けのガイド

1 項目を足すときの手順と決めごと。迷ったら見本 4 件(`dissolve`・`fresnel-rim`・`dolly-zoom`・`pendulum-wave`)を写し台にする。

## 0. 最初に決めること

| 決めること                 | 書く場所                     | 注意                                                                                          |
| -------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------- |
| id(小文字英数字とハイフン) | 全ファイル名                 | 後から変えない(お気に入りの保存に使う)                                                        |
| 種類と分類                 | `kind`・`cat`                | 分類は `src/data/categories.ts` の 14 個から。種類と分類の組が合わないと verify:data が落とす |
| 比較の 2 状態              | `compare.off` / `compare.on` | off は「この技法を使わない普通のやり方」。デモの `update(t, on)` の `on` で切り替える         |
| ループ秒数                 | `loop`                       | デモは 0〜loop で 1 周し、頭と尻の絵が一致するようにする                                      |
| 代表コマ                   | デモの `still`               | 一覧のサムネイル・動きを減らす設定・検証で使う。技法がいちばん分かる瞬間                      |

## 1. データ(`src/data/items/<分類>.ts`)

型は `src/data/types.ts`。分類ごとのファイルが `export default Item[]` を出す。

- **文章は自作の日本語**。参考サイトの文章・言い回し・語彙は使わない。
- `summary`: 何をする技法か(30 字以上)。`lookFor`: デモのどこを見ると分かるか。`caution`: 使うときの落とし穴。`tips`: 真似するときのポイント(2 つ以上)。
- `values`: 数値チップ。画角・時間・イージング・uniform の値など、**デモと一致する数**だけ。
- `uses`(用途)・`impressions`(印象)は `src/data/vocab.ts` の語彙から。
- **事実は確かめたものだけ書く**。パラメータ名・関数名・ノード名は、検証スクリプトで実際に動かしたものに限る。確かめていない手順は任意の作り方(Unreal・Unity など)に `verified: false` で書く。
- コードは**貼らずに `?raw` で読み込む**(検証に使うファイルと同じ中身になる。verify:data が一致を確かめる)。

```ts
import glsl from "../../../shaders/<id>.glsl?raw";
import hlsl from "../../../shaders/<id>.hlsl?raw";
import vex from "../../../houdini/<id>/snippet.vex?raw"; // Python なら snippet.py と lang: "python"
import three from "../../methods/<id>/three.ts?raw";
```

## 2. デモ(`src/demos/<id>.ts`)と Three.js の作り方(`src/methods/<id>/three.ts`)

- `three.ts` は**技法の芯だけ**を `three` だけに依存して書く(読む人がそのまま持ち出せる形)。デモはそれを呼び、舞台・小道具・HUD を足す。
- デモの約束(`src/demos/types.ts`):
  - `setup(S)` で舞台を組む。`S.studio({...})` を 1 回呼ぶ(光・影・床・霧が揃う)。小道具は `S.props`、素材は `S.mat`。
  - `update(t, on)` は **t と on だけ**で絵を決める。`Math.random()`・`Date.now()`・前のフレームの状態は使わない(乱数は `kit/math.ts` の `rng(seed)`)。
  - カメラは `S.camera.position`・`S.camera.fov` と `S.target`(見る点)を決めるだけ。`lookAt` とラボの補正はビューアが行う。
  - `select` で主役の物を返すと、DCC の選択のように橙の輪郭線で縁取られる(見た目だけ。1〜数個に絞る。ディゾルブのように `discard` で穴が開く物は型が穴を反映しないので、中身などの穴の開かない物を選ぶ)。
  - HUD の数値(`hud` の `lines`)は `名前 値` を ` · ` で区切って書く。ビューアが「名前 | 値」の情報欄に並べる(例: `FOV 35.3° · DIST 3.62`)。
  - `hud(t, on)` で左上の札と左下の数値を返す。`uniforms` でラボに出す uniform を返す(シェーダー項目)。
  - シーンの外で作った破棄が要る物は `S.track(x)` に登録する(シーンの中の物はビューアが破棄する)。
- 質感を揃える: 色は `PALETTE`(`kit/materials.ts`)の札から。差し色は 1 項目につき 1 色(青緑か琥珀)を強く使う。小道具は単純な形の組み合わせで、新しく作るなら `kit/props.ts` に足して他の項目でも使う。
- **参考サイトの見本と同じ題材・小道具(タイル反転・看板・CRT やカセットの小道具など)は使わない**。

## 3. GLSL(`shaders/<id>.glsl`)

- 1 ファイルに `//== vertex ==` と `//== fragment ==` の見出しを置く(`kit/glsl.ts` の `splitStages` が 2 段に分ける)。見出しより前のコメントは両方の先頭に付く。
- **シェーダー項目**: デモが `ShaderMaterial` にこのソースをそのまま渡す。光と霧の uniform(`uLightDir`・`uLightColor`・`uSkyColor`・`uGroundColor`・`uFogColor`・`uFogNear`・`uFogFar`)を宣言し、デモで `studio.bind(material)` すると舞台と同じ値になる。
- **モーション項目**: その動きを頂点シェーダーやポスト処理で再現する短い例にする。デモでは使わないので、verify:render が最小の舞台(ハーネス)で描く。
  - `// @harness geometry=boxes`(箱の列)または `// @harness geometry=sphere radius=0.09 instances=12`(球のインスタンス描画)
  - `uniform float uTime;` は秒が入る。ほかの uniform は `uniform float uLoop; // @default 6` のように既定値を書く(vec3 は `0,0.8,0`)。
  - 時間を進めると絵が変わらないと落ちる。

## 4. HLSL(`shaders/<id>.hlsl`)

- エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)で、GLSL と同じ計算を書く。
- ファイルの先頭に、コンパイルする入口ごとに `// @verify <プロファイル> <入口>` を書く(例: `// @verify vs_6_0 VSMain`)。
- 警告もエラー扱い(`-WX`)。dxc 10.0.22621 は BOM のない UTF-8 の日本語コメントを読めないので、検証は BOM を付けた写しで行う(ファイルは BOM なしのままでよい)。

## 5. Houdini(`houdini/<id>/`)

- `snippet.vex`(ラングルに貼るコード)か `snippet.py`(ノードやパラメータを組む関数)をタブに載せる。
- `build.py` は `run(here)` を持ち、`snippet.*` を読み込んでノードを組み、**cook して結果を確かめる**(属性ができたか・値が期待どおりか)。失敗なら `assert` で落とす。戻り値は確かめた内容の短い文の配列(verify:houdini がそのまま出す)。
- 手順(`steps`)には、build.py で実際に使ったノードとパラメータだけを書く。

## 6. 確かめる順番

```sh
npm run verify:data                     # 文章・語彙・コードの一致
npm run verify:render -- --only <id>    # デモと GLSL(--verbose で輝度の数値も出る)
npm run verify:hlsl
npm run verify:houdini
npm run posters                         # サムネイルを書き出し直す
npm run dev -- --port 5181              # 画面で確かめる(ラボの端の値・比較・舞台裏)
```

最後に `npm run lint && npm run typecheck && npm run build` を通す。

## 7. 書くときの注意(よくある失敗)

- 比較の off/on でカメラの道筋が変わる項目は、舞台裏の通り道も変わる(ビューアが自動で描き直す)。
- ラボの「画角」はカメラを前後に動かして被写体の大きさを保つ。カメラの位置そのものを見せたい項目では、HUD の数値がラボの補正前か後かを `lines` の書き方で分かるようにする。
- 文章に数値を書いたら、`values`・デモ・作り方の数値と食い違っていないか見直す。
