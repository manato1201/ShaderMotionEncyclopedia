/* リトポロジーの四角形エッジフロー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/retopology-quad-edge-flow.glsl|.hlsl・houdini/retopology-quad-edge-flow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "張り替えの境目が頭を横切ること。三角形は向きがばらばらで、四角形は起伏に沿って整列する。",
  caution: "流れを優先しすぎると元の形への追従が甘くなる。",
  tips: ["関節まわりは同心円状の流れにすると潰れにくい", "価数3や5の異常頂点の置き場所が品質を左右する"],
  methods: {
    three: {
      lang: "ts",
      notes: "三角形の網と四角形ループを線分で用意し、x座標順に描画範囲を切り替えて境目を進める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で頭の輪郭の中で、流れのない三角形の網と起伏に沿う四角形ループの境目を進める最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で頭の輪郭の中で、流れのない三角形の網と起伏に沿う四角形ループの境目を進めるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
