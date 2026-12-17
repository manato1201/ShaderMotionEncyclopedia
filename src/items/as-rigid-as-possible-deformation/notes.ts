/* ARAP変形(剛体に近づける) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/as-rigid-as-possible-deformation.glsl|.hlsl・houdini/as-rigid-as-possible-deformation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "まず「伸びてしまう変形」の状態を確認し、次に「局所の形を保つ変形」へ変わる境目を見る。端を引いても部分部分の形が保たれ、全体が曲がるように変形する様子に注目すると、原理の働きが読み取れる。",
  caution: "反復最適化のため、大きなメッシュでは計算が重い。",
  tips: ["回転推定と位置更新を交互に繰り返す", "ハンドルの拘束と組み合わせて編集する"],
  methods: {
    three: {
      lang: "ts",
      notes: "波打つ面を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "同心円の計算を位相で進める。freq 14・cycles 4・amp 0.33 がデモとそろう。",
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
      notes: "グリッドの各点に同心円の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
