/* 大きさの恒常性(網膜像と距離の掛け算) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/size-constancy-distance-scaling.glsl|.hlsl・houdini/size-constancy-distance-scaling/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手がかりを奪うと見かけが変わるかを見る。像の大きさ自体は変わっていない点も確認する。",
  caution: "補正は完全ではなく、距離が大きいほど過小や過大の誤差が残る。",
  tips: ["距離の手がかりを揃えて補正を助ける", "手がかりを奪うと効果が崩れる"],
  methods: {
    three: {
      lang: "ts",
      notes: "群れを時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "格子の計算を位相で進める。freq 11・cycles 1・amp 0.24 がデモとそろう。",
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
      notes: "グリッドの各点に格子の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
