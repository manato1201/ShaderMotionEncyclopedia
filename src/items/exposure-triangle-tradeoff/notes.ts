/* 露出の三要素の綱引き — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/exposure-triangle-tradeoff.glsl|.hlsl・houdini/exposure-triangle-tradeoff/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "三条件の増減が互いを打ち消す関係を思い浮かべて見る。配分によりぼけや粗さの印象が変わる点も確認する。",
  caution: "感度を上げるとノイズが増え、絞りと速度にはそれぞれ副作用がある。三要素は完全には等価ではない。",
  tips: ["優先したい性格を先に決める", "副作用を見て配分する"],
  methods: {
    three: {
      lang: "ts",
      notes: "棒の列を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "勾配の計算を位相で進める。freq 5・cycles 4・amp 0.54 がデモとそろう。",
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
