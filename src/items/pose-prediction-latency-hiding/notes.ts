/* 姿勢予測による遅延隠し(外挿で先回りする) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pose-prediction-latency-hiding.glsl|.hlsl・houdini/pose-prediction-latency-hiding/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "要素が実際の位置より少し先に描かれる所を見る。急な方向転換で行き過ぎる点も確認する。",
  caution: "予測の先が長いほど誤差が大きくなる。加速度の変化には弱い。",
  tips: ["予測の先を遅れに合わせる", "行き過ぎの上限を付ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "道の移動を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "勾配の計算を位相で進める。freq 13・cycles 1・amp 0.4 がデモとそろう。",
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
      notes: "グリッドの各点に勾配の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
