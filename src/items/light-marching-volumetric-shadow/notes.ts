/* ライトマーチングによる体積影 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/light-marching-volumetric-shadow.glsl|.hlsl・houdini/light-marching-volumetric-shadow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "光が届く縁が明るく、密度の奥と底ほど暗くなる点と、太陽と反対側の地面に落ちる濃く柔らかい雲影を見る。off では雲が一様に明るくなり、地面の雲影も消える。",
  caution: "視線側と光源側の刻み数の積でコストが増えるため、刻みの削減や事前計算が要る。",
  tips: ["刻み数を視線側より減らす", "密度の事前積分を検討する"],
  methods: {
    three: {
      lang: "ts",
      notes: "密度を光の向きへ刻んでτを積分し透過率exp(-τ)を得る芯(lightMarchTau)。デモは雲の球46個の深さで近似する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で雲の密度場を光の向きへ8段刻んで光学的厚さτを積分し、透過率exp(-τ)で雲の奥と底を暗くする最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で雲の密度場を光の向きへ8段刻んで光学的厚さτを積分し、透過率exp(-τ)で雲の奥と底を暗くするCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
