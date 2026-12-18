/* 線形ブレンドスキニング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/linear-blend-skinning.glsl|.hlsl・houdini/linear-blend-skinning/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "肘の付近で皮膚が折れずに滑らかに曲がること。重みは肘±0.55m で遷移し、off では境目で折れて潰れる。",
  caution: "大きくねじると飴の包み紙のように細く潰れる欠点がある。重みの付け方が品質を大きく左右する。",
  tips: ["重みは関節を挟んで滑らかに分布させる", "ねじれの大きい部位は別の方式を検討する"],
  methods: {
    three: {
      lang: "ts",
      notes: "腕のチューブ頂点を2骨でスキニングする最小構成。重み遷移の幅で滑らかさが変わる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "腕の表面点を2骨の変換で重み付き平均する線形ブレンドスキニング。off は重みを段差にして境目で折れる。",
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
        "スペアパラメータ time・loop・on・blend_width を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
