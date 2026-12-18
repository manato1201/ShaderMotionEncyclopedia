/* UV島の詰め込み配置(パッキング) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/uv-island-packing.glsl|.hlsl・houdini/uv-island-packing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "チェッカーの帯の大きさが面ごとにそろうか。ラベルがぼやけたり引き伸ばされたりしないかを見る。",
  caution: "島同士を近づけすぎるとミップマップで色が混ざる。",
  tips: ["島の周囲に余白を確保してにじみを防ぐ", "重要部位の島を大きくして解像度を配分できる"],
  methods: {
    three: {
      lang: "ts",
      notes: "木箱・樽へ同じテクスチャを貼り、off では低解像度と引き伸ばしの面を混ぜる。後ろの板はアトラスの島配置そのもの。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、UV島を回転・配置してテクスチャ領域の空きを減らし、使用率を上げる。on=1が「島が詰まって使用率が高く鮮明になる」、on=0が「空きが多く解像度が無駄になる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 詰め込み探索(パッキングの最適化)そのものではなく、配置前後の島の矩形と使用率の違いを示す最小形。配置は事前に決めた例。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(UV島を回転・配置してテクスチャ領域の空きを減らし、使用率を上げる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 詰め込み探索(パッキングの最適化)そのものではなく、配置前後の島の矩形と使用率の違いを示す最小形。配置は事前に決めた例。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点を板のuvとみなす最小再現で、UV島を回転・配置してテクスチャ領域の空きを減らし、使用率を上げる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「空きが多く解像度が無駄になる」になる。近似の明記: 詰め込み探索(パッキングの最適化)そのものではなく、配置前後の島の矩形と使用率の違いを示す最小形。配置は事前に決めた例。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
