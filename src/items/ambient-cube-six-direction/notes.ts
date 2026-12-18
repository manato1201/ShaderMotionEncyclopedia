/* アンビエントキューブ(六方向) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ambient-cube-six-direction.glsl|.hlsl・houdini/ambient-cube-six-direction/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "面の向きを変えると色味が滑らかに移る点を見る。鋭い方向性は表せないことも確認する。",
  caution: "方向の分解能が低く、場所による変化は別途プローブ等で補う必要がある。",
  tips: ["方向色は環境から焼き込む", "法線成分の二乗で混ぜる"],
  methods: {
    three: {
      lang: "ts",
      notes: "六色と法線の成分の二乗による混合の芯(ambientCubeColor)。デモの室内の場面はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で法線の成分の二乗を重みに±X・±Y・±Z六色を混ぜるアンビエントキューブを、回る球面の法線で評価する最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で法線の成分の二乗を重みに±X・±Y・±Z六色を混ぜるアンビエントキューブを、回る球面の法線で評価するCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
