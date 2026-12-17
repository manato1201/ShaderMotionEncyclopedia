/* 図地分離(主題と背景の割り当て) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/figure-ground-segregation.glsl|.hlsl・houdini/figure-ground-segregation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "輪郭がどちらの側の形として読まれるかを見る。反転の瞬間に前後が入れ替わる点も確認する。",
  caution: "割り当ては面積や対称性などの要因で揺れるため、意図と逆に読まれることがある。",
  tips: ["主題側に割り当ての要因を集める", "反転させたい場合は要因を拮抗させる"],
  methods: {
    three: {
      lang: "ts",
      notes: "板の模様を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "市松の計算を位相で進める。freq 9・cycles 1・amp 0.42 がデモとそろう。",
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
