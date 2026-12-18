/* 金属の傷 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/scratch-metal.glsl|.hlsl・houdini/scratch-metal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "板を照らす光が揺れるたび、斜めの深い傷と横の浅い擦れが順にきらめく。傷のない所は鋭いハイライト、傷の所はぼけた光になり、溝は暗く縁は地金色に光る。",
  caution:
    "傷を色だけで描くと、光の向きが変わっても同じ見え方になって嘘くさい。粗さ(ハイライトのぼけ)と一緒に変えるのが要点。細線は画面で 1 画素より細くなるとちらつくので、頻度は板の大きさに合わせる。",
  tips: [
    "傷は方向の違う数組の細線に分けると、擦れ・引っかき・縦傷の性格が出る",
    "行ごとのハッシュで傷の有無と明るさを決め、途切れをノイズで作ると自然になる",
    "傷の所は粗さを上げてハイライトをぼかす。色の暗さだけでは金属らしくならない",
    "光を小さく揺らすと傷がきらめき、静止画よりずっと傷らしく見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "金属板の箱に GLSL タブのシェーダーを貼り、光の向き uniform を 1 周期で揺らして傷をきらめかせる。比較の off では傷だけが消える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。ヘアライン、3 方向の傷、粗さの変化によるハイライトのぼけを計算する。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 2.2 × 1.5、Rows 110・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで scratch_amt・effect_on を出す(time・loop は使わない)",
        "scratch と rough をマテリアルの粗さに回すと、傷の所だけ光がぼける",
      ],
      notes:
        "グリッドの各点に色 Cd、傷の量 scratch、粗さ rough を書く。effect_on を 0 にすると傷のない金属になる。",
      verified: true,
    },
  },
};
export default notes;
