/* 折りたたみ(屏風のように畳む) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fold-transition.glsl|.hlsl・houdini/fold-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "青緑の面が6枚の帯に分かれて交互に折れ、左端へ畳まれていくにつれて台座の部屋が右から現れる。帯ごとに明るさが違うので、折れ目と角度がそのまま読める。off では面が出ず場面だけ替わる。",
  caution: "帯の数を増やすと細かく畳めるが、1枚ごとの絵が読めなくなる。折れ角を大きくしすぎると帯同士が重なってちらつく。ここでは6枚・最大72°に抑えている。",
  tips: [
    "帯の位置は蝶番の連なりとして計算すると、畳むほど全体の幅が自然に縮む",
    "帯ごとに法線が違うので、同じ色でも明暗の縞が出て折れが読める",
    "畳む方向を寄せる側に決めると、次の場面の主役を先に出せる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "6枚の帯を蝶番の連なりとして配置し、折れ角を ease 済みの進行 pe で振る。表は前の場面、裏は次の場面の色。off は面を隠してカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは境界の左右で色を切り替えるだけの最小の形(帯の縞は入っていない)。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "画面空間の近似。畳み終わった側に次の場面を出すだけの形(帯の縞は入っていない)。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@mask(1=次の場面)と f@amount(sin の山)を Cd に使う",
      ],
      notes: "画面の点の格子で、t=0 は mask 0・amount 0、t=2.5 で amount が立ち、t=5 で全部 mask 1 になることを確かめる想定の build.py。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
