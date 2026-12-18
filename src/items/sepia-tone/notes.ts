/* セピア調 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sepia-tone.glsl|.hlsl・houdini/sepia-tone/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の静物を見る。on では全体が茶色の濃淡になり、花や果物の色の違いは明るさの違いとして残る。off と比べると、明暗の並びは概ね同じでも印象が古びて見える。",
  caution: "配合の合計が 1 を超える成分があるので、明るい所が白へ潰れやすい。amount を下げて元の色を残すと、古さと鮮明さの釣り合いが取りやすい。",
  tips: [
    "配合は R=(0.393,0.769,0.189)・G=(0.349,0.686,0.168)・B=(0.272,0.534,0.131) の行列",
    "amount 1.0 がこのデモの値。下げるほど元の色が戻る",
    "周辺減光や粒を足すと古写真らしくなるが、階調を潰しすぎない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 512 × 320 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。表示色へ直してから配合を掛け、線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。配合の行列を掛ける。uOn = 0 で元の絵。",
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
        "「スペアパラメータを作る」ボタンで amount を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
