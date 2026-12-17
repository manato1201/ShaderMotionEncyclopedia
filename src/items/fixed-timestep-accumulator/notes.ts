/* 固定刻みとアキュムレータ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fixed-timestep-accumulator.glsl|.hlsl・houdini/fixed-timestep-accumulator/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "描画の揺れと物理の進みの均一さを比べる。余りの補間で滑らかさが保たれることを見る。",
  caution: "処理が追いつかないと蓄積が膨らみ、さらに遅れる悪循環が起きる。",
  tips: ["蓄積に上限を設けて切り捨てる", "補間用に前後の状態を保持する"],
  methods: {
    three: {
      lang: "ts",
      notes: "回転体を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(2)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "干渉模様の計算を位相で進める。freq 5・cycles 2・amp 0.3 がデモとそろう。",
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
      notes: "グリッドの各点に干渉模様の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
