/* 菱形ワイプ(菱形が広がる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/diamond-wipe-transition.glsl|.hlsl・houdini/diamond-wipe-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "台座の部屋が菱形の中から現れ、左右の角が先に画面の端へ届き、次に上下、最後まで下の隅に前の場面が残る。円ワイプと式は距離の測り方だけが違い、それだけで境界の性格が変わる。off では菱形の境界がなく一瞬で替わる。",
  caution: "菱形は角の方向に速く広がるので、主役が角の近くにいると早く切り替わりすぎる。中心を y=0.05 にずらしているため下の隅までの距離が最も大きく、割る数を 1.95 にして遷移の終わりでちょうど届くようにしている。",
  tips: [
    "距離を |x| と |y| の和にすると菱形、長さにすると円になる。マスクの式1つで形が決まる",
    "重みを変えると菱形の縦横比が変わる。画面の縦横比に合わせて選ぶ",
    "縁の発光線は角で折れるので、境界の形がいちばん読み取りやすい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "入ってくる場面の素材を複製し、onBeforeCompile で菱形マスクを注入して外側を discard する。off はマスクを切ってカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは物の色を菱形の内外で切り替え、場面の色合いで表す最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "本来の形のポスト処理。菱形の内側に次の場面、外側に前の場面を出す。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@mask(1=次の場面)を Cd や合成のマスクに使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
