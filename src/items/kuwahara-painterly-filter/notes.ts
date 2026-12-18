/* 桑原フィルタ(絵画調平滑化) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/kuwahara-painterly-filter.glsl|.hlsl・houdini/kuwahara-painterly-filter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "面の内側が均一になり、家や木の輪郭が少しうねって残る点を見る。草や葉の細部が塊にまとめられることも確認する。",
  caution: "象限が大きいと形が崩れる。細い線は消えてしまう。",
  tips: ["最も均一な象限を選ぶ", "絵画調の平坦化"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL版の桑原フィルタを板に貼る最小構成。uniformはuTime・uLoop・uOn・uRadius。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "各画素の4象限で3×3標本の平均と輝度分散を計算し、分散最小の象限の平均色を採用する桑原フィルタの実計算。off は半径をほぼ0にして原画に戻す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・radius を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
