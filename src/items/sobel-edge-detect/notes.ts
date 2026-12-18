/* ソーベル輪郭検出 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sobel-edge-detect.glsl|.hlsl・houdini/sobel-edge-detect/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の花瓶と花、果物の鉢、本を見る。on では形の境目が白い線になり、平らな面は暗く沈む。布の縞や皿の同心円の所は線が密になる。off の絵と重ねて見ると、線が境目に一致していることが分かる。",
  caution: "明るさの差で測るので、明るさが同じで色だけ違う境目は拾えず、逆に影の境目は輪郭になる。ノイズの粒も差として拾うため、先に少しぼかすと線が安定する。",
  tips: [
    "横の差は重み (−1,0,1 / −2,0,2 / −1,0,1)、縦はその転置。強さは √(gx²+gy²) × gain",
    "gain 2.0・元の絵を 0.15 だけ混ぜるのがこのデモの値",
    "線を色付けしたいときは、強さを色の混ぜ具合に使う",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。表示色の明るさで差を測り、結果を線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。3×3 の重みで左右・上下の差を測る。uOn = 0 で元の絵。",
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
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 161・Columns 161)",
        "Attribute Wrangle(Points)で模様の色 Cd を作る(確かめ用の模様は build.py の PATTERN)",
        "もう 1 つ Attribute Wrangle(Points)を置き、入力 0 と 1 の両方に模様のノードをつないで、このコードを貼る",
        "「スペアパラメータを作る」ボタンで gain・base_mix・step を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
