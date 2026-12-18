/* ガウスぼかし — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gaussian-blur.glsl|.hlsl・houdini/gaussian-blur/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の布の縞とろうそくの炎を見る。on では細い縞が溶けて灰色になり、炎の光が周りへなめらかににじむ。花瓶や果物の大きな形は残る。off と比べると、細部から先に消えることが分かる。",
  caution: "読む範囲を広げるほど点数が増えて重くなるので、実際は横と縦に分けて 2 回掛けるか、小さくした絵に掛ける。明るい所を線形のまま平均しないと、光のにじみが暗く濁る。",
  tips: [
    "重みは exp(−(x²+y²) ÷ (2×1.2²))。読む間隔 step 2.0 px で σ は約 2.4 px",
    "横→縦の 2 回に分けると、点数は 5×5=25 から 5+5=10 に減る",
    "このデモは ±2 点(±4 px、約 1.7σ)で切るので端の重みが残る。輪を避けたい本番では σ の 2〜3 倍まで読む",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。線形 HDR のまま平均するので、炎のにじみが明るいまま広がる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。5×5 の重み付き平均。uOn = 0 で元の絵。",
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
        "「スペアパラメータを作る」ボタンで step・amount を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
