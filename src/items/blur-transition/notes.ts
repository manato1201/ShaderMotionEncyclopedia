/* ぼかし遷移(焦点が溶けて替わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blur-transition.glsl|.hlsl・houdini/blur-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板に映る柱の部屋がぼけて色の塊になり、最もぼけた瞬間に場面が替わって、台座の部屋の輪郭が結び直す。ぼけの山が入れ替えを隠すので、替わった瞬間そのものは見えない。off ではぼけがなく、絵が一瞬で替わる。",
  caution: "ぼかしは絵の情報を消すので、長く続けると何を見ているか分からなくなる。ここでは最大半径を画面幅の 0.012 に抑えている。板に映す形で見せているが、画面全体に掛ける場合は同じ素材を全画面の板に当てる。",
  tips: [
    "ぼけ量は sin(πp) の山にし、入れ替えは山の頂点で行う",
    "半径を大きくするより、タップ数を増やす方がぼけの質が上がる",
    "明るい点を残すと、ぼけても場面の色の手がかりが残る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな描画先に場面を描き、9タップのぼかしを掛けた板に映す。ぼけ量は sin(πp) に比例。off はぼけ量 0 でカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは色を輝度の灰色へ寄せ、周辺を暗くしてぼけを近似する最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "本来の形のポスト処理。場面の絵を9タップでぼかし、頂点で場面を替える。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@amount(ぼけの割合。半径は 0.012 × amount)と f@mask(1=場面B)を Cd や合成に使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
