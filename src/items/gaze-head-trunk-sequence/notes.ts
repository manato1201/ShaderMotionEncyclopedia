/* 振り向きの順序(視線→頭→体幹) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gaze-head-trunk-sequence.glsl|.hlsl・houdini/gaze-head-trunk-sequence/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "瞳が先に動き、頭と体幹が遅れて同じ方向へ回る順序のずれを見る。左右の残像は0.55秒前後の段階で、向きのずれが一枚でも読める。",
  caution: "小さな角度では頭や体幹はほとんど動かない。順序の時間差は状況で変わる。",
  tips: ["速い部位から動かす", "角度に応じて分担を変える"],
  methods: {
    three: {
      lang: "ts",
      notes: "視線・頭・体幹へ位相をずらした正弦を与え、速い部位から遅い部位へ受け渡す。off は全て同じ位相。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、視線・頭・体幹の順に遅延と振幅を分けて回し、振り向きの順序を作る。on=1が「視線が先に動き頭と体幹が遅れてついてくる」、on=0が「全身が同時に回る機械的な動きになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 骨格アニメーションではなく、部位ごとの遅延量(視線先行・頭・体幹の順)を位相のずれで表す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(視線・頭・体幹の順に遅延と振幅を分けて回し、振り向きの順序を作る)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 骨格アニメーションではなく、部位ごとの遅延量(視線先行・頭・体幹の順)を位相のずれで表す最小形。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点を板のuvとみなす最小再現で、視線・頭・体幹の順に遅延と振幅を分けて回し、振り向きの順序を作る。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「全身が同時に回る機械的な動きになる」になる。近似の明記: 骨格アニメーションではなく、部位ごとの遅延量(視線先行・頭・体幹の順)を位相のずれで表す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
