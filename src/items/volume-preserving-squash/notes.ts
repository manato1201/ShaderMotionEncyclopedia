/* 体積保存の押し潰し — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/volume-preserving-squash.glsl|.hlsl・houdini/volume-preserving-squash/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "まず「潰れて体積の減る形」の状態を確認し、次に「横へ広がって体積を保つ形」へ変わる境目を見る。上下に潰れるほど横へ広がり、全体の体積が変わらない様子に注目すると、原理の働きが読み取れる。",
  caution: "広がり方向の選び方で見た目の自然さが変わる。",
  tips: ["行列式の絶対値が1であることが体積保存の条件", "筋肉や柔らかい物の表現の基礎になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "球の表面を時間 t と比較の on だけで決める。位相は t / 10 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "波の計算を位相で進める。freq 3・cycles 3・amp 0.48 がデモとそろう。",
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
      notes: "グリッドの各点に波の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
