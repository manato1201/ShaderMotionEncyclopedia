/* 退場は入場より速く弱く — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/exit-faster-than-enter.glsl|.hlsl・houdini/exit-faster-than-enter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "カードの入れ替わりで、去る側が先に消えて来る側が順に入ること。残像は入場側が長く濃く、退場側は短く薄い。off では両方が長く重なる。",
  caution: "退場を弱めすぎると、消えたこと自体に気づかれない。削除など重要な退場は例外として扱う。",
  tips: ["退場の時間は入場より短くする", "重要な消失は弱めない"],
  methods: {
    three: {
      lang: "ts",
      notes: "入場550ms・退場200msで時間を分け、退場の移動距離も小さくする。off では退場も入場と同じにする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上でカードの入れ替わりで退場200ms・入場550msと時間を分け、退場の移動と不透明度を弱くする最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点でカードの入れ替わりで退場200ms・入場550msと時間を分け、退場の移動と不透明度を弱くするCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
