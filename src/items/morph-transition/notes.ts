/* モーフ(形が溶けて別の形になる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/morph-transition.glsl|.hlsl・houdini/morph-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "台座の上の球がへこんで輪になり、色も青緑から琥珀へ移る。背景の柱と箱も同じ進行で溶け替わるので、場面全体が一つの変形として読める。off では球と輪が一瞬で入れ替わり、同じ物だというつながりが消える。",
  caution: "2つの形で頂点の対応が取れていないと、途中でねじれて破綻する。ここでは球面の格子 (u, v) を共通の物差しにして、球と輪の両方を同じ格子で表している。対応の取り方がモーフの品質を決める。",
  tips: [
    "両方の形を同じパラメータ格子で書くと、頂点同士の対応が自動で取れる",
    "位置だけでなく色も同じ進行で補間すると、変形が一つの出来事に見える",
    "背景は不透明度の溶け替えで十分。主役の形の変化が視線を引く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "球面格子の頂点を CPU で球と輪の位置の間を補間し、法線を計算し直す。背景は不透明度で溶かす。off は進行を 0 か 1 に固定してカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは2場面の色の補間に、半径が移る輪の光を重ねる最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "画面空間の近似。2場面の絵を補間し、移る輪の光を重ねる。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@mask(補間の進行)を Cd の混ぜ合わせに使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
