/* 主虹のデカルト角 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/primary-rainbow-descartes.glsl|.hlsl・houdini/primary-rainbow-descartes/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "色の順序が外側の赤から内側の紫へ並び、副虹では逆になる点を見る。",
  caution: "虹は物体ではなく観測者ごとに位置が変わる。副虹は二回反射で色順が逆になる。",
  tips: ["色順を守る", "中心を反太陽点に置く"],
  methods: {
    three: {
      lang: "ts",
      notes: "半径角42°の主虹と51°の副虹の色帯の芯(rainbowColor)。デモの空と雨粒420個はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で反太陽点を中心に半径角42°の主虹(外が赤・内が紫)と51°の副虹(色順が逆)を描く最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で反太陽点を中心に半径角42°の主虹(外が赤・内が紫)と51°の副虹(色順が逆)を描くCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
