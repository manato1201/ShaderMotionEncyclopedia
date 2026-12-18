/* 補正シェイプとポーズ空間変形 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/corrective-pose-space.glsl|.hlsl・houdini/corrective-pose-space/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "肘を曲げたときの上腕の太さを見る。onでは二頭筋が盛り上がって太さが保たれ、offでは曲げるほど細く潰れる。",
  caution: "補正形状はポーズごとに用意する手間がかかる。補間が粗いと中間ポーズで形が崩れる。",
  tips: ["代表的なポーズで補正を用意する", "補間の滑らかさを確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "肘14°〜128°と二頭筋の倍率(補正あり最大×1.55、なしは潰れる)の芯(correctiveState)。デモの人物はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で肘の角度14°から128°へ曲げる腕を描き、補正ありでは二頭筋が最大×1.55に盛り上がり、なしでは細く潰れる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で肘の角度14°から128°へ曲げる腕を描き、補正ありでは二頭筋が最大×1.55に盛り上がり、なしでは細く潰れるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
