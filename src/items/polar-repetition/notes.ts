/* 角度の繰り返し — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/polar-repetition.glsl|.hlsl・houdini/polar-repetition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "外側12枚・内側8枚の花びらが等角度で輪になることと、中心に近い内側ほど密になる点を見る。offは一直線の列。",
  caution: "中心付近では隣の複製との距離が縮み、距離場の正確さが落ちやすい。",
  tips: ["要素は区画の幅より小さく保つ", "中心付近の重なりを確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "外側12枚(30°ごと)・内側8枚(45°ごと)の花びら配置の芯(petalTransforms)。デモの花はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で角度を12等分・8等分する区画へ折り返して花びらを輪状に繰り返す。offは一直線の列最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で角度を12等分・8等分する区画へ折り返して花びらを輪状に繰り返す。offは一直線の列Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
