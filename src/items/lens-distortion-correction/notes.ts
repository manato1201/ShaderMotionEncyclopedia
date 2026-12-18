/* レンズ歪み補正（樽型に曲がった直線を戻す） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lens-distortion-correction.glsl|.hlsl・houdini/lens-distortion-correction/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "建物の窓の列と柱の直線が、補正の境目の左右で曲がっているかまっすぐかを見る。中心ほど変化が小さく、端ほど大きい。",
  caution: "補正すると端の画角が少し失われる。強い補正では端が引き伸ばされて粗くなる。",
  tips: ["r' = r(1 + k1 r² + k2 r⁴) で引き直す", "直線の多い被写体で係数を測る"],
  methods: {
    three: {
      lang: "ts",
      notes: "建物の絵を画面いっぱいに貼り、歪み係数 k1（−0.32）で樽型に曲げる。on では補正の境目が横切り、右側だけ係数を 0 にして補正後の直線と比べる。逆写像による再標本化そのものは行わない近似。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "建物の格子を半径3次式の歪みで標本化する。on は逆写像を固定点反復で解いて補正し、off は歪んだまま。係数k1=-0.32。",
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
        "スペアパラメータ time・loop・on・k1 を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
