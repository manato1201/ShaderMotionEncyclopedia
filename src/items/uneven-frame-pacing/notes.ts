/* フレームペーシングの不均一 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/uneven-frame-pacing.glsl|.hlsl・houdini/uneven-frame-pacing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "長い間隔の直後に詰まって進む所を見る。平均の速さだけでは滑らかさが決まらない点を確認する。",
  caution: "平均値の計測では問題が見えない。処理の山が一箇所に集まると間隔が乱れる。",
  tips: ["間隔の分布で評価する", "処理の山を分散させる"],
  methods: {
    three: {
      lang: "ts",
      notes: "棒の列を時間 t と比較の on だけで決める。位相は t / 10 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "点の格子の計算を位相で進める。freq 6・cycles 3・amp 0.5 がデモとそろう。",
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
      notes: "グリッドの各点に点の格子の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
