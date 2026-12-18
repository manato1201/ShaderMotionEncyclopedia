/* 皮膚の表面下散乱(SSS) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/dipole-bssrdf.glsl|.hlsl・houdini/dipole-bssrdf/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "顔の明暗境界の影側に赤みがにじむことと、耳が後ろの光で透けること。顔が向く向きで境界が移る。",
  caution: "双極子近似は均一な媒体の近似であり、層構造や血管などは表せない。散乱係数の波長依存が色を決める。なおデモとThree.js版は双極子積分ではなく wrap lighting+透過項の近似である。",
  tips: ["明暗境界の赤みは散乱色と wrap 幅で調整する", "耳などの薄い部分の透けは後方光の透過項で分けて足す"],
  methods: {
    three: {
      lang: "ts",
      notes: "wrap lighting で境界を回り込ませ、境界付近に赤い散乱光と後方光の透過項を足すシェーダー。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球の陰影に双極子プロファイルに基づく境界のぼかしと赤みにじみ、薄い耳状部分の透過を加える近似。off は通常の拡散。",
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
        "スペアパラメータ time・loop・on・scatter・wrap を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
