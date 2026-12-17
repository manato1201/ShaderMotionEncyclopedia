/* 異方性リメッシュ(曲率方向) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/anisotropic-curvature-remeshing.glsl|.hlsl・houdini/anisotropic-curvature-remeshing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "まず「一様な三角形の網」の状態を確認し、次に「曲率に沿って伸びた三角形」へ変わる境目を見る。稜線に沿って細長い三角形が並び、平らな所は大きな三角形のままになる様子に注目すると、原理の働きが読み取れる。",
  caution: "曲率の推定が不安定な場所では三角形の向きが暴れる。",
  tips: ["同じ面数でも等方より稜線をよく近似できる", "計量テンソルで目標の辺長を方向ごとに与える"],
  methods: {
    three: {
      lang: "ts",
      notes: "組み立てを時間 t と比較の on だけで決める。位相は t / 8 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "勾配の計算を位相で進める。freq 11・cycles 1・amp 0.18 がデモとそろう。",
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
