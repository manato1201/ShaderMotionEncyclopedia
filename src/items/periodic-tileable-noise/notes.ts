/* 継ぎ目のないタイル模様(周期ノイズ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/periodic-tileable-noise.glsl|.hlsl・houdini/periodic-tileable-noise/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "タイル境界をまたいで模様が連続する様子。繰り返しの周期が目立たないかも見る。",
  caution: "周期が小さいと繰り返し自体が模様として目立つ。",
  tips: ["周期をオクターブごとに倍にすると整合する", "テクスチャの事前生成に向く"],
  methods: {
    three: {
      lang: "ts",
      notes: "格子座標を周期で割った余りにする周期値ノイズでタイルを生成する。off は周期なしで端が一致しない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、格子座標を周期で折り返してハッシュを引く周期ノイズで、継ぎ目のない繰り返しを作る。on=1が「並べても継ぎ目が見えず模様が流れる」、on=0が「周期をそろえないため境界に継ぎ目が出る」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(格子座標を周期で折り返してハッシュを引く周期ノイズで、継ぎ目のない繰り返しを作る)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、格子座標を周期で折り返してハッシュを引く周期ノイズで、継ぎ目のない繰り返しを作る。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「周期をそろえないため境界に継ぎ目が出る」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
