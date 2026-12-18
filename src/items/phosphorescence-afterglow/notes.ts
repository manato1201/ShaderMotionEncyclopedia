/* 燐光の残光 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/phosphorescence-afterglow.glsl|.hlsl・houdini/phosphorescence-afterglow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "消灯後に星・月・石の明るさが指数的にゆっくり減衰するのを見る。デモの充電時間は固定で、励起時間による強さの違いは見せていない。",
  caution: "減衰は温度にも依存する。蛍光と違い、放出には遅れがある。",
  tips: ["減衰をゆっくりにする", "励起時間で強さを変える"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL版の蓄光シェーダーを板に貼る最小構成。uniformはuTime・uLoop・uOn・uTau。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "1.25秒の消灯後、蓄光の明るさを exp(-t/1.05) で減衰させる。off は消灯で即座に暗くなる。",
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
        "スペアパラメータ time・loop・on・tau を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
