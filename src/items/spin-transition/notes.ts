/* 回転遷移(一回転して替わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spin-transition.glsl|.hlsl・houdini/spin-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "柱の部屋全体が回り始め、背を向けた半回転の瞬間に台座の部屋へ替わって、正面へ戻ってくる。足元の輪が回転の間だけ光って軌跡を示す。off では回転がなく、場面が一瞬で替わる。",
  caution: "回転が速いと目が回るので、1回転に2秒かけ、両端をゆっくりにしている。場面の外側に回転で見えてしまう物があると破綻するので、舞台は回転の中心の周りに収める。",
  tips: [
    "入れ替えは背を向けた半回転の瞬間。正面の絵同士が直接つながらない",
    "戻りは逆回転にすると、往復が一つの動きとして読める",
    "足元に軌跡の輪を光らせると、回転の中心と勢いが読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "両場面を回転する群に入れ、角度を ease 済みの進行 pe の式で振り、半回転で場面を替える。off は回転を止めてカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは画面座標を回して縞を回し、半回転で色を替える最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "画面空間の近似。画面座標を回転させながら場面の絵を替える。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@amount(sin の山。輪の発光に使う)と f@mask(1=場面B)を Cd に使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
