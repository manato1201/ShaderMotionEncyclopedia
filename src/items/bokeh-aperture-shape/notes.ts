/* ボケの絞り形状 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bokeh-aperture-shape.glsl|.hlsl・houdini/bokeh-aperture-shape/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "背景の光点 42 個が六角形のボケになり、手前の街灯にピントが合っていること。off では同じ光点が円形になる。",
  caution: "ボケの核(絞り形状のスタンプ)が大きいとサンプル数が増える。形を強調しすぎると不自然になる。",
  tips: ["絞り形状の核で光点をスタンプするとボケの形になる", "画面端では欠けて猫の目になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL版のボケを板に貼る最小構成。uniformはuTime・uLoop・uOn・uBlades。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "42個の光点を六角形(絞り羽根6枚)の距離場で描く。開口が開くほどボケは大きく丸に近づく。off は円形ボケ。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・blades を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
