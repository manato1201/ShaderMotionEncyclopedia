/* クロスディゾルブ(重ねて溶かす) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cross-dissolve-scenes.glsl|.hlsl・houdini/cross-dissolve-scenes/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "遷移の真ん中では柱と台座、2人のマネキンが半透明で重なって見える。どちらか一方だけが見える時間は遷移の外だけで、重なり具合は HUD の混合比どおりに移る。off では重なる瞬間がなく、視線の置き場が急に替わる。",
  caution: "半透明の間は奥行きの描画順で絵が乱れやすい。ここでは素材を複製して透明化し、不透明度が 0.98 以下の間は深度書き込みを切っている。不透明度の合計が 1 の混合なので白く飛ぶことはないが、二重像で輪郭がぼやけるので、重ねる時間は短めが安全。",
  tips: [
    "混合比は ease inOutCubic で、両端をゆっくりすると重なりが穏やかに始まる",
    "重ねる2場面は主役の画面上の位置を近づけると、溶けながら視線が運ばれる",
    "素材は場面ごとに複製してから透明化する。共有素材を触ると舞台全体が透ける",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "両場面の素材を複製して透明化し、不透明度を 1-mix と mix で振る。不透明度が 0.98 以下の間は depthWrite を切る。off は不透明度の切り替えだけでカットになる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは2つの場面の色を mix で混ぜる最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "本来の形のポスト処理。2つの場面の絵を混合比で lerp する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@mask(混合比)を Cd の混ぜ合わせに使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
