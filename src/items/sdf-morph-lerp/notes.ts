/* 距離場の補間モーフ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-morph-lerp.glsl|.hlsl・houdini/sdf-morph-lerp/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "中央に大きく映る中間形(球が膨らんだままトーラスの穴が開きかけた形など)と、背後の残像、両脇の小さな球・立方体を見比べる。体積が保たれない点も確かめる。offでは中間形が消えて形が重なって切り替わる。",
  caution: "補間した場は真の距離ではなく、歩幅と法線の前提が弱くなる。",
  tips: ["中間形の見た目を事前に確認する", "安全率を下げて描画の破綻を防ぐ"],
  methods: {
    three: {
      lang: "ts",
      notes: "距離場モーフのフラグメントシェーダーを板に貼る最小構成。球→トーラス→立方体の補間をレイマーチングで描く。デモは中央の中間形にモーフ前後の残像と両脇の始点・終点を重ねる表示で、この最小構成には含まれない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "3つの距離場を時間で補間してレイマーチングする。off は距離場を補間せず、形の入れ替えだけで比べる。",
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
        "スペアパラメータ time・loop・on・blend を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
