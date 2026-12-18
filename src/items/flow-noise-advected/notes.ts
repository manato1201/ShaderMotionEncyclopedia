/* 流れる模様(フローノイズ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flow-noise-advected.glsl|.hlsl・houdini/flow-noise-advected/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "模様の山が移動するだけでなく形も変わる様子。単なるスクロールとの違いを見る。",
  caution: "回転の速さが速すぎると模様が崩れて沸騰したように見える。",
  tips: ["勾配の回転速度で流れの強さを決める", "煙や雲のうねりに向く"],
  methods: {
    three: {
      lang: "ts",
      notes: "パーリンノイズの勾配を時刻で回転させるフローノイズをフラグメントシェーダーで描く。回転は 1 ループでちょうど 1 回転する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "格子点の勾配ベクトルをループで1回転させるPerlinフローノイズを4オクターブ合成する。off は勾配を回さない静止ノイズ。",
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
        "スペアパラメータ time・loop・on・scale を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
