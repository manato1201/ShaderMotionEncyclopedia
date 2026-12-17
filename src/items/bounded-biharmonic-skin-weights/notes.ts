/* 有界双調和スキンウェイト — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bounded-biharmonic-skin-weights.glsl|.hlsl・houdini/bounded-biharmonic-skin-weights/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "まず「急に切り替わる影響」の状態を確認し、次に「滑らかに移る影響」へ変わる境目を見る。関節まわりの影響色が、急に切れず滑らかに移り変わる様子に注目すると、原理の働きが読み取れる。",
  caution: "制約付き最適化のため、単純な距離ベースより計算が重い。",
  tips: ["重みが負にならないので予期せぬ逆変形が起きにくい", "ハンドルはボーン以外に点やケージも使える"],
  methods: {
    three: {
      lang: "ts",
      notes: "関節を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "渦巻きの計算を位相で進める。freq 9・cycles 3・amp 0.48 がデモとそろう。",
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
      notes: "グリッドの各点に渦巻きの値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
