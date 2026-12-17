/* 頂点クラスタリング簡略化 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vertex-clustering-simplification.glsl|.hlsl・houdini/vertex-clustering-simplification/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "まず「密な頂点群」の状態を確認し、次に「セルごとに統合された頂点」へ変わる境目を見る。格子のセルごとに頂点が吸い寄せられて一つになる様子に注目すると、原理の働きが読み取れる。",
  caution: "セルより小さい細部は消え、セル境界をまたぐ近い頂点は統合されず段差が残ることがある。",
  tips: ["高速だが品質は二次誤差法に劣る場面が多い", "代表点の選び方で形の崩れ方が変わる"],
  methods: {
    three: {
      lang: "ts",
      notes: "点群を時間 t と比較の on だけで決める。位相は t / 4 の小数部で、係数は整数周期(2)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "市松の計算を位相で進める。freq 8・cycles 2・amp 0.43 がデモとそろう。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・freq・cycles・amp を出し、time にキーを打つ",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと模様が光る",
      ],
      notes: "グリッドの各点に市松の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
