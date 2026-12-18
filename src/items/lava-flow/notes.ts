/* 溶岩流 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lava-flow.glsl|.hlsl・houdini/lava-flow/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "溶岩は水路の中央ほど白く熱く、縁ほど赤黒い。地殻の板はゆっくり下流へ流れ、板と板の割れ目から光が漏れる。両岸の岩は熱を受けて縁だけ赤く染まる。",
  caution: "全面をオレンジのノイズにすると、ただの発光模様になる。冷えた地殻の暗い部分を残し、熱い所を割れ目と中央に絞ることが温度感の芯。流れの速さは速すぎると水に見える。",
  tips: [
    "熱の色は黒→赤→橙→黄白のランプで引く。明るさは色とは別に熱量で決める",
    "地殻の板はボロノイで作り、境界を光らせる",
    "流れは周期ノイズのクロスフェードで継ぎ目なく下流へ送る",
  ],
  methods: {
    three: { lang: "ts", notes: "地面の板に溶岩のシェーダーを貼り、両岸に岩を置く。uOn で冷えた岩と溶岩を切り替える。", verified: true },
    glsl: { lang: "glsl", notes: "板の uv に対して蛇行する水路マスクを作り、中を流れる熱ノイズと地殻の割れ目の光で満たす。off では冷えた黒い岩になる。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点に溶岩と岩の色を Cd、熱の明るさを value に書く。on を 0 にすると冷えた岩になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
