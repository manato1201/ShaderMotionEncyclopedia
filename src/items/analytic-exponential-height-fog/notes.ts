/* 指数高度フォグの解析積分 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/analytic-exponential-height-fog.glsl|.hlsl・houdini/analytic-exponential-height-fog/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "谷底に霧が溜まり、山頂と塔の灯り(y 3.02)が霧の上面(y 1.45)の上に晴れて見えること。off の一様な霧では山頂まで霞む。",
  caution: "密度分布が指数型でない霧には使えない。光源からの散乱を入れると式が複雑になる。",
  tips: ["解析式で刻みを省く", "水平視線の極限を処理する"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL版の高度霧を板に貼る最小構成。uniformはuTime・uLoop・uOn・uScaleHeight・uDensity。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "視線に沿った指数密度の解析積分で光学的厚さを求め、山並みの各層へ霧を掛ける。off は距離だけの一様霧。",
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
        "スペアパラメータ time・loop・on・scale_height・density を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
