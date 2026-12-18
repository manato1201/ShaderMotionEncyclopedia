/* モチーフの繰り返し模様（壁紙・タイル） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/domain-repetition-modulo.glsl|.hlsl・houdini/domain-repetition-modulo/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "同じ花が規則正しく並び、端で切れた図柄が反対側から続く継ぎ目のなさを見る。",
  caution: "周期が目立ちすぎると人工的に見える。図柄に変化を持たせたり、2 周期を混ぜたりする。",
  tips: ["uv を fract で折り返すだけ", "図柄の端同士がつながるよう描く"],
  methods: {
    three: {
      lang: "ts",
      notes: "実物の場面を組み、絵は時間 t と比較の on だけで決める。位相は t / 4 の小数部で、ループの頭と尻が一致する。off は「図柄が一つだけ」、on は「壁一面に繰り返す模様」。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で花の図柄1つをuvの剰余(fract)で8x5回繰り返し、横へ1周期分流して継ぎ目なくつなぐ最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で花の図柄1つをuvの剰余(fract)で8x5回繰り返し、横へ1周期分流して継ぎ目なくつなぐCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
