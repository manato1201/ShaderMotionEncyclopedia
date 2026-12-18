/* 等高線の地形図（マーチングスクエア） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/marching-squares-contours.glsl|.hlsl・houdini/marching-squares-contours/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "線が密な所は急斜面、疎な所は緩やか。山頂の周りに閉じた輪ができているのを見る。",
  caution: "格子が粗いと等高線が角ばる。鞍部では線のつながり方に注意する。",
  tips: ["格子の各セルで線分のつながりを決める", "主曲線だけ太くすると読みやすい"],
  methods: {
    three: {
      lang: "ts",
      notes: "実物の場面を組み、絵は時間 t と比較の on だけで決める。位相は t / 5 の小数部で、ループの頭と尻が一致する。off は「濃淡だけの地形」、on は「等高線が引かれた地形図」。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "高さ場から等値線までの距離を勾配で推定して等高線を描く。主曲線は5本ごとに太い。off は段彩だけ。",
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
        "スペアパラメータ time・loop・on・interval を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
