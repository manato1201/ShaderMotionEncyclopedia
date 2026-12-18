/* ソラリゼーション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/solarize-effect.glsl|.hlsl・houdini/solarize-effect/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の静物の明暗を見る。on では白い皿やろうそくの明るい所が暗く折り返し、中間の明るさの花瓶や果物がいちばん明るく見える。炎の光る部分も沈んで、縁に明るい輪が残る。off の明るさの並びと比べると、途中から逆転している。",
  caution: "成分ごとに折り返すので、色相も大きく変わる。しきい値 0.50 では折り返しは連続だが、0.50 から離れたしきい値では境目に段差ができ、ノイズが目立つことがある。",
  tips: [
    "出力 = x > threshold ? 1 − x : x。threshold 0.50 がこのデモの値",
    "しきい値を上げると折り返す範囲が明るい所だけに狭まる",
    "境目をなめらかにすると縁の輪が柔らかくなるが、このデモは鋭い折り返しのまま",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 512 × 320 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。表示色へ直してから折り返し、線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。成分ごとに step で切り替える。uOn = 0 で元の絵。",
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
        "「スペアパラメータを作る」ボタンで threshold・amount を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
