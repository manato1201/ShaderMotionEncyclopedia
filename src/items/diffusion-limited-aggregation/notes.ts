/* 拡散律速凝集 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/diffusion-limited-aggregation.glsl|.hlsl・houdini/diffusion-limited-aggregation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "枝先が優先的に伸び、内部の窪みが埋まりにくい様子を見る。遮蔽の効果を確認する。",
  caution: "粒子を一つずつ歩かせるため、大きな塊の生成は遅い。",
  tips: ["固着確率で枝の太さが変わる", "電着や結晶成長の模型になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "格子110x72・粒子850個のランダムウォークと固着の芯(growDla)。デモの窓ガラスの場面はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で枝先ほど伸びる霜の樹枝の見た目を、角度方向のノイズで枝分かれさせて育てる近似。粒子850個の格子シミュレーション本体はデモ側最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で枝先ほど伸びる霜の樹枝の見た目を、角度方向のノイズで枝分かれさせて育てる近似。粒子850個の格子シミュレーション本体はデモ側Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
