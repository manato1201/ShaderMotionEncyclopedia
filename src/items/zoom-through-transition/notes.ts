/* くぐり抜けズーム(輪を通って替わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/zoom-through-transition.glsl|.hlsl・houdini/zoom-through-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "カメラが青緑の輪へ進み、輪が画面いっぱいに広がって通り抜けた先に、琥珀の台座の部屋が待っている。くぐる瞬間に画角が広がるので速度感が出る。off ではカメラが跳んで場面だけ替わり、地続きの感じが消える。",
  caution: "輪の内側を通る間、近くの面がカメラの近平面で切れてちらつきやすい。ここでは輪に短い筒を付けて、切り替えの瞬間を筒の内側に隠している。通り抜けた後の視線の向きを決めておかないと、場面がどこにあるか迷う。",
  tips: [
    "入れ替えは輪の面を過ぎる瞬間に行い、筒の内側で隠す",
    "くぐる直前に画角を広げると、同じ速度でも勢いが増して見える",
    "向こう側の主役は輪の中心の延長線上に置くと、視線がそのまま届く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "カメラの位置・注視点・画角を ease 済みの進行 pe の式で決め、輪の面を過ぎる瞬間に場面を替える。輪には短い筒を付けた。off はカメラごと跳ぶカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは広がる輪の内側に次の場面を出し、同心円の帯で筒を表す最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "画面空間の近似。中心から広がる円の内側に次の場面を出し、輪の縁を光らせる。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@mask(1=次の場面)と f@amount(sin の山)を Cd に使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
