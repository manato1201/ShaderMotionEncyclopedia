/* 押し込みズーム(寄って替わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/push-zoom-transition.glsl|.hlsl・houdini/push-zoom-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "マネキンへカメラが押し込み、顔が画面を埋める最接近の瞬間に場面が替わり、台座の部屋から引き戻していく。画角も一緒に広がるので、寄りながら周囲が流れる圧力が出る。off ではカメラが止まったまま場面だけ替わる。",
  caution: "寄りすぎると主役の面にカメラがめり込む。ここでは最接近のカメラ z を 1.1 に止めている。寄る速さが一定だと機械的に見えるので、前半は加速、後半は減速の山にしている。",
  tips: [
    "距離は sin の山で寄せると、寄りの加速と引きの減速が自然につながる",
    "画角を寄りと一緒に広げると、周囲の流れで速度感が増す",
    "入れ替えは最接近の瞬間。画面が主役で埋まっている間に替える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "カメラの距離と画角を進行 p の式で決め、最接近の瞬間に場面を替える。off はカメラを止めてカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは 2 場面の色を混ぜ、放射状の筋で寄りの勢いを表す最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "画面空間の近似。中心へ拡大しながら次の場面へ替える。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@amount(sin の山)と f@mask(1=場面B)を Cd に使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
