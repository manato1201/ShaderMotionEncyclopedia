/* スフィアトレーシング(SDFレイマーチング) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sphere-tracing.glsl|.hlsl・houdini/sphere-tracing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左の視点から彫刻へ伸びるレイ上の球の列と、彫刻の表面の滑らかさを見る。onでは球が表面へ近づくほど小さくなり、offでは一定の大きさの球が並ぶ。onでは輪郭が滑らかで細部も残り、offでは表面に同心円状の段差が出て細い部分が欠ける。",
  caution: "距離場が真の距離を過大評価していると、表面を飛び越えて穴が開く。滑らかな合成では距離が正確でなくなる。",
  tips: ["歩幅は距離場の値そのものを使うのが要点", "遠い所では大きく、近い所では細かく進む"],
  methods: {
    three: {
      lang: "ts",
      notes: "フラグメントシェーダーで球・トーラス・箱の距離場を滑らかに合成し、レイマーチングで描く。onでは距離場の値だけ進み、offでは一定刻みで進めて荒れを見せる。デモ手前の球の列は歩幅の表示で、シェーダー内のステップそのものではない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、距離場の値だけ一歩進むスフィアトレーシングでSDF形状を描く。on=1が「距離場の値だけ進み滑らかな表面になる」、on=0が「一定刻みで進み表面に段差と穴が出る」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(距離場の値だけ一歩進むスフィアトレーシングでSDF形状を描く)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、距離場の値だけ一歩進むスフィアトレーシングでSDF形状を描く。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「一定刻みで進み表面に段差と穴が出る」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
