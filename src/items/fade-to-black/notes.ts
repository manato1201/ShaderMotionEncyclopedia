/* 黒へのフェード(暗転) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fade-to-black.glsl|.hlsl・houdini/fade-to-black/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "柱の部屋がゆっくり暗くなり、真っ暗になった瞬間に場面が替わり、台座のある部屋が明るさを取り戻す。暗さの山は遷移のちょうど真ん中(3.0s)で、入れ替えはその一点だけ。off では同じ時刻に絵がぱっと替わる。",
  caution: "暗転を長くしすぎると、終わったのか故障なのか分からなくなる。真っ暗の保持は一瞬で十分で、ここでは保持を入れず sin の山の一点で替えている。音がある映像では、音も一緒に落とすかどうかで印象が大きく変わる。",
  tips: [
    "暗さは sin(πp) の山にすると、落とす速さと戻す速さが自然につながる",
    "入れ替えは必ず暗さ最大の瞬間に行う。少しずれると前の場面が透けて見える",
    "章の区切りでは暗転を長め、場面の移動では短めにすると時間の跳び方が伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "画面全体の板を最後に描き、不透明度を sin(πp) で動かすだけ。撮影カメラのときだけ描くので舞台裏では消える。off は板を出さず同じ時刻に場面だけ替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは物の色に暗さを掛け、場面の入れ替えは色合いで表す最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "本来の形のポスト処理。2つの場面の絵のうち今の場面を出し、黒へ混ぜる。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@amount(暗さ)と f@mask(1=場面B)を Cd や合成に使う",
      ],
      notes: "画面の点の格子で、t=0 は amount 0・mask 0、t=2.5 で amount が山に近づき、t=5 で mask 1・amount 0 になることを確かめる想定の build.py。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
