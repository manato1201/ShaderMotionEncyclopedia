/* かかとからつま先への転がり — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/foot-rocker-heel-to-toe.glsl|.hlsl・houdini/foot-rocker-heel-to-toe/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "接地点がかかと 0% からつま先 100% へ移り、足の傾きが +24° から −36° へ変わること。off では足裏全体が平らに着いて平らに離れる。",
  caution: "靴や地面の硬さで転がり方は変わる。つま先接地の走法では順序が異なる。",
  tips: ["支点の移動を途切れさせない", "蹴り出しへつなげる"],
  methods: {
    three: {
      lang: "ts",
      notes: "足と脛の最小構成。接地点を支点とする転がりを同じ式で動かす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "接地点の移動と支点回りの回転で足の転がりを計算する。off は平らに着いて平らに離れる。",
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
        "スペアパラメータ time・loop・on・stride を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
