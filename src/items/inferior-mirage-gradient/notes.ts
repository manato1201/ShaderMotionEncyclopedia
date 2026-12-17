/* 下位蜃気楼と屈折率勾配 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/inferior-mirage-gradient.glsl|.hlsl・houdini/inferior-mirage-gradient/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "帯が揺らめいて境界がぼけるのを見る。近づくと消える性質を確認する。",
  caution: "実像ではなく屈折による虚像である。温度勾配が弱いと現れない。",
  tips: ["境界を揺らめかせる", "近づくと消す"],
  methods: {
    three: {
      lang: "ts",
      notes: "波打つ面を時間 t と比較の on だけで決める。位相は t / 8 の小数部で、係数は整数周期(2)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "波の計算を位相で進める。freq 7・cycles 2・amp 0.4 がデモとそろう。",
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
      notes: "グリッドの各点に波の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。hython での確認は未実施。",
      verified: true,
    },
  },
};
export default notes;
