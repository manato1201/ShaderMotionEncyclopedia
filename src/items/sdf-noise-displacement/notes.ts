/* 距離場へのノイズ変位 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-noise-displacement.glsl|.hlsl・houdini/sdf-noise-displacement/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球の表面の模様として、凹凸の細かさと振幅の関係を想定で見る。法線の陰影が凹凸に追随する点も確かめる。",
  caution: "ノイズの勾配が大きいと距離場が真の距離から外れ、レイが表面を飛び越える。",
  tips: ["振幅と周波数の積を抑える", "安全率を下げて穴の有無を確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "球の表面を時間 t と比較の on だけで決める。位相は t / 8 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "干渉模様の計算を位相で進める。freq 16・cycles 4・amp 0.405 がデモとそろう。",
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
