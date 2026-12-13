/* 回転板(裏返して替わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rotate-through-transition.glsl|.hlsl・houdini/rotate-through-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "青緑の板が回り始め、真横を向いて一本の線になった瞬間を境に、琥珀の裏側が広がってくる。板の幅の縮み方で回転の角度が読める。off では板が出ず、場面が一瞬で替わる。",
  caution: "回転が速すぎると裏返しの意味が読めず、遅すぎると板の絵の粗さが目立つ。板の表裏の絵は様式化した模様なので、実写を貼る場合はテクスチャに差し替える。真横の瞬間に背景の場面も替えておくと、板の外側のつながりが保てる。",
  tips: [
    "角度は ease inOutCubic で、真横の前後を速くすると切れ味が出る",
    "表と裏で色を大きく変えると、裏返ったことが一目で分かる",
    "板の縁に発光線を入れると、真横で線になっても位置が読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "両面に場面の模様を描く板を回転させ、真横の瞬間に背景の場面を替える。off は板を隠してカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは板の幅を |cos(πpe)| で縮め、表裏の色を切り替える最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "画面空間の近似。横方向の縮みで板を表し、表裏で場面の絵を替える。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@mask(1=場面B)と f@amount(真横への近さ)を Cd に使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
