/* スムーズボロノイ(滑らかな最小値) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/smooth-voronoi-blend.glsl|.hlsl・houdini/smooth-voronoi-blend/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "境界で色が溶け合い、セルの角が丸くなる点を見る。壺が回っても模様がつながることも確認する。",
  caution: "滑らかさが強いとセルの個性が消え、ただのうねりになる。",
  tips: ["滑らかさの度合いで硬さと柔らかさを調整する", "高さ場にすると丸みのある地形になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "セルの距離で重み exp(-kF) を作り色を滑らかに混ぜるスムーズボロノイの板シェーダー最小再現。近似の明記: 距離場の滑らかな最小値ではなく重み付け平均。offでは鋭い境界。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、セルの距離で重み exp(-kF) を作り、色を滑らかに混ぜるスムーズボロノイ。on=1が「境界が丸みを帯びて溶け合う」、on=0が「鋭い境界のセル模様になる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 距離場の滑らかな最小値そのものではなく、距離による重み付け平均で境界を溶かす近似。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(セルの距離で重み exp(-kF) を作り、色を滑らかに混ぜるスムーズボロノイ)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 距離場の滑らかな最小値そのものではなく、距離による重み付け平均で境界を溶かす近似。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、セルの距離で重み exp(-kF) を作り、色を滑らかに混ぜるスムーズボロノイ。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「鋭い境界のセル模様になる」になる。近似の明記: 距離場の滑らかな最小値そのものではなく、距離による重み付け平均で境界を溶かす近似。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
