/* アンビエントキューブ(六方向) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ambient-cube-six-direction.glsl|.hlsl・houdini/ambient-cube-six-direction/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "面の向きを変えると色味が滑らかに移る点を見る。鋭い方向性は表せないことも確認する。",
  caution: "方向の分解能が低く、場所による変化は別途プローブ等で補う必要がある。",
  tips: ["方向色は環境から焼き込む", "法線成分の二乗で混ぜる"],
  methods: {
    three: {
      lang: "ts",
      notes: "回転体を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "市松の計算を位相で進める。freq 6・cycles 3・amp 0.36 がデモとそろう。",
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
