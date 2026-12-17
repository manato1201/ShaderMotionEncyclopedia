/* 凸包の構築 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/convex-hull-wrapping.glsl|.hlsl・houdini/convex-hull-wrapping/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "まず「点群だけの状態」の状態を確認し、次に「凸包に包まれた状態」へ変わる境目を見る。散らばった点群の外側に面が張られ、内部の点が包の中へ消える様子に注目すると、原理の働きが読み取れる。",
  caution: "凹んだ形では包が実物より大きくなる。",
  tips: ["衝突判定の近似形状としてよく使われる", "包の頂点は元の点群の一部になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "点群を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(2)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "同心円の計算を位相で進める。freq 10・cycles 2・amp 0.43 がデモとそろう。",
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
