/* クロマキー合成と緑の色被り除去 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/chroma-key-spill-suppression.glsl|.hlsl・houdini/chroma-key-spill-suppression/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "人物の輪郭と白いシャツの縁を見る。offでは緑の縁取りが付き、シャツにも緑が被る。onでは等圧線や前線のある天気図が輪郭まで見え、服の色も戻る。脇のモニターが元のグリーンバック映像である。",
  caution: "前景に背景色と近い色があると穴が開く。細い髪や半透明物は抜きが難しい。",
  tips: ["スピル除去は縁の色だけを弱めるのが要点", "背景の明るさに合わせて前景の露出も合わせる"],
  methods: {
    three: {
      lang: "ts",
      notes: "地形・等圧線・前線まで描いた天気図パネルの前に人物を置き、offでは一回り大きい緑のシルエットを後ろに重ね、シャツの色にも緑を被せて縁取りと色被りを表す。脇のモニターには元のグリーンバック映像を描く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上でグリーンバックの人物から緑の強さでマットを作り、スピル除去(gをrとbの平均以下に抑える)あり/なしで天気図へ合成する最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点でグリーンバックの人物から緑の強さでマットを作り、スピル除去(gをrとbの平均以下に抑える)あり/なしで天気図へ合成するCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
