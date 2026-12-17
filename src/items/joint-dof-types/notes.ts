/* 関節の自由度の型 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/joint-dof-types.glsl|.hlsl・houdini/joint-dof-types/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "許された軸の方向にだけ動く条件を思い浮かべて見る。型の違いで姿勢の印象が変わるかも確認する。",
  caution: "自由度を減らしすぎると表現できる姿勢が狭まる。球関節は回転の順序や制限の扱いが難しい。",
  tips: ["実際の関節構造に型を合わせる", "不要な軸は早めに固定する"],
  methods: {
    three: {
      lang: "ts",
      notes: "関節を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "放射の計算を位相で進める。freq 10・cycles 4・amp 0.53 がデモとそろう。",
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
      notes: "グリッドの各点に放射の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
