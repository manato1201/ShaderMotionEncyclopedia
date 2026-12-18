/* 色ガラスの色付き影(ステンドグラス) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/translucent-colored-shadows.glsl|.hlsl・houdini/translucent-colored-shadows/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "窓から床へ大きく伸びる色の斑が、ガラスの色と対応する点、重なった所で色が混ざる点を見る。offでは同じ形の黒い影だけになる。",
  caution: "重なった透過の合成は近似になりやすく、不透明物との混在では扱いが複雑になる。",
  tips: ["透過色と深度を同じ地図に持つ", "不透明物は透過率ゼロで書く"],
  methods: {
    three: {
      lang: "ts",
      notes: "ステンドグラスの窓と、床へ投影した色の斑を置く。offでは斑を黒い影に切り替える。光の振れで斑が移動する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "6枚の色ガラスの透過色を光方向にずらして床へ投影する近似。on は透過色に染まる影、off は黒い影。",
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
        "スペアパラメータ time・loop・on・transmittance を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
