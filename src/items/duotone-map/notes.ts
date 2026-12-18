/* デュオトーン(2色の階調) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/duotone-map.glsl|.hlsl・houdini/duotone-map/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の静物の明暗を見る。on では暗い所が紺、明るい所が淡い黄になり、中間はその混ざった色になる。花や果物の元の色は消え、明るさの並びだけが残る。",
  caution: "色の情報は捨てるので、色で区別していた物は明るさが近いと見分けられなくなる。2 色の明るさの差が小さいと階調が平らになる。",
  tips: [
    "出力 = mix(shadow, highlight, 明るさ^gamma)。gamma 1.0 がこのデモの値",
    "影 #1d2a4a と明部 #f2d492 のように、明るさの差のある 2 色を選ぶ",
    "gamma を上げると中間が影側へ寄り、下げると明部側へ寄る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 512 × 320 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。2 色は表示色のまま uniform で渡す(NoColorSpace)。表示色で混ぜて線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。明るさで 2 色を混ぜる。uOn = 0 で元の絵。",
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
        "「スペアパラメータを作る」ボタンで amount・gamma・shadow・highlight を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
