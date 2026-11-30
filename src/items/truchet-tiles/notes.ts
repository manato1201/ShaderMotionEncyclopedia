/* トルシェのタイル(つながる模様) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/truchet-tiles.glsl|.hlsl・houdini/truchet-tiles/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では、セルの境目がどこにも見えず、線が曲がりながらどこまでもつながる。閉じた輪と長い道が混ざり、青緑の光がどの線の上でも途切れずに同じ向きへ流れる。off はセルの縁の格子が見えるだけ。箱の 6 面にも同じ迷路が出る。",
  caution: "線を辺の中点(セルの縁の真ん中)で必ず通すのがつながる条件。弧の半径や中心を変えると隣と合わなくなる。セルの乱数をワールド座標で取ると、物を動かしたときに模様が滑る(このデモは物体の座標で取る)。遠くでは線が細くなってちらつくので、fwidth で縁をぼかしている。",
  tips: [
    "セルの向きは hash(セルの番号 + シード) > 0.5 で決める。シードを変えると別の迷路になる",
    "反転した向きも、4 分円の端は必ず辺の中点に来る(Houdini の確かめでは、辺の中点 112 点すべてが弧の上)",
    "弧に沿った位置は、上下の辺で 0・左右の辺で 1 になる。セルの市松(i + j の偶奇)で片方を 1 − s にすると、流れの向きが線の上でそろう",
    "1 本の弧の上の光の数を整数にすると、セルの境目で光がつながる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。床の円板(セル 0.4)と箱(セル 0.25)で素材を分け、uFlow を 6 秒で 0 → 3 に動かす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uTruchetOn = 0 でセルの縁の格子になる(比較の off)。",
      verified: true,
    },
    hlsl: { lang: "hlsl", notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 8 × 8・Rows 161・Columns 161。点の間隔 0.05)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cell・width・seed を出す(cell 1・width 0.12)",
        "Cd に線の色が入る。seed を変えると迷路が変わる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、どのセルでも辺の中点が弧の上(距離 1e-4 未満)にあること、セルの中心は線の外であること、反転したセルが約半分(64 セル中 52%)であることを確かめている(houdini/truchet-tiles/build.py)。",
      verified: true,
    },
  },
};
export default notes;
