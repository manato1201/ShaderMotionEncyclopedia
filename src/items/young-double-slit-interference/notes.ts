/* ヤングの二重スリット干渉 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/young-double-slit-interference.glsl|.hlsl・houdini/young-double-slit-interference/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "縞の間隔が波長と距離で変わるのを見る。中央が明るいことを確認する。",
  caution: "光源の可干渉性が低いと縞は消える。スリット幅による包絡線も重なる。",
  tips: ["中央を明るくする", "包絡線を重ねる"],
  methods: {
    three: {
      lang: "ts",
      notes: "板の模様を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "縞の計算を位相で進める。freq 9・cycles 3・amp 0.15 がデモとそろう。",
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
      notes: "グリッドの各点に縞の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
