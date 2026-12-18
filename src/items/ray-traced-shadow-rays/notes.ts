/* 細い格子でも崩れない硬い影(シャドウレイ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ray-traced-shadow-rays.glsl|.hlsl・houdini/ray-traced-shadow-rays/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "格子の背後から差す光で、硬い格子影が手前の地面中央と人形の形の上でも崩れずに落ちる所を見る。offでは光が格子を素通りして影が消える。",
  caution: "レイの本数と交差判定の負荷が大きく、面光源の柔らかさには複数サンプルが要る。",
  tips: ["レイの始点を法線方向へ少しずらす", "交差は光源までの距離で打ち切る"],
  methods: {
    three: {
      lang: "ts",
      notes: "格子フェンス越しの光で地面と人形に格子影を落とす実景。デモはシャドウレイ自体ではなく Three.js のシャドウマップで硬い影の見え方を再現する。offでは格子の影落としを切る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "地面と人形への着色で、光源方向へ距離場をマーチして遮蔽を調べるシャドウレイの最小実装。off は遮蔽判定なし。",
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
        "スペアパラメータ time・loop・on・light_angle を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
