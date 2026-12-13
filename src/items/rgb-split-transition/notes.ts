/* RGB分割(色がずれて替わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rgb-split-transition.glsl|.hlsl・houdini/rgb-split-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板に映る柱の輪郭から赤と青の縁が左右に離れ、色割れの頂点で場面が替わって、台座の部屋の色が重なり直す。輪郭が二重になるので、ぼかしと違って形の手がかりは残る。off では色割れがなく一瞬で替わる。",
  caution: "ずれを大きくしすぎると絵が読めなくなり、故障の演出としても安っぽくなる。ここでは最大 ±0.02 に抑えている。色覚の個人差で赤青のずれの見え方は変わるので、ずれの大きさ自体でも合図が伝わるようにする。",
  tips: [
    "赤と青を反対向きにずらし、緑は元の位置に残すと形が読める",
    "ずれ量は sin(πp) の山にし、入れ替えは頂点で行う",
    "縦方向のずれを少し混ぜると、信号の乱れらしくなる。ここでは横だけに絞っている",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな描画先に場面を描き、赤と青のサンプル位置を左右にずらした板に映す。ずれ量は sin(πp) に比例。off はずれ量 0 でカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは左側で赤、右側で青を強め、緑を弱めて色割れを近似する最小の形(サンプル位置はずらさない)。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "本来の形のポスト処理。場面の絵の赤と青を左右にずらして合成する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@amount(ずれの割合。ずれは ±0.02 × amount)と f@mask(1=場面B)を Cd や合成に使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
