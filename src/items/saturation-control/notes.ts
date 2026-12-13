/* 彩度の調整 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/saturation-control.glsl|.hlsl・houdini/saturation-control/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の色とりどりの球を見る。on では色が濃くなって球同士の違いが強まるが、マネキンの白や柱の灰色はほとんど変わらない。off と比べると、鮮やかさだけが上がったことが分かる。",
  caution: "上げすぎると強い色が範囲の外へ出て、階調が潰れて蛍光色のように見える。すでに鮮やかな色ほど先に潰れるので、弱い色だけを上げる方法と使い分ける。",
  tips: [
    "出力 = 灰色 + (色 − 灰色) × saturation。灰色は輝度(0.2126, 0.7152, 0.0722)で作る",
    "saturation 0 で白黒、1 で元の色。1.8 がこのデモの値",
    "範囲の外へ出た色は切り取るので、上げる前に露出を少し下げると潰れにくい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。表示色へ直してから調整し、線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。輝度の灰色との混ぜ具合で決める。uOn = 0 で元の絵。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、全画面の三角形(SV_VertexID から作る)で描く形で書いた。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)で模様の色 Cd を作る(確かめ用の模様は build.py の PATTERN)",
        "もう 1 つ Attribute Wrangle(Points)を置き、模様のノードをつないで、このコードを貼る",
        "「スペアパラメータを作る」ボタンで saturation を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
