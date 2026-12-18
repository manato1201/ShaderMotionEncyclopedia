/* ねじれた塔(ドメインのねじり) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-twist-domain.glsl|.hlsl・houdini/sdf-twist-domain/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "下の階はほぼそのままで、上の階ほど回転が大きいこと。窓の帯が螺旋を描く。",
  caution: "ねじりが強いと距離場が真の距離から外れ、歩幅の安全率を下げる必要がある。",
  tips: ["ねじり量に応じて安全率を調整する", "稜の連続性を目視で確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "各階のスラブを高さに比例した角度で回す。ねじれ量はループで育って戻る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で高さごとに座標を回すドメインのねじりで、26階の塔を最大165°まで螺旋にねじる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で高さごとに座標を回すドメインのねじりで、26階の塔を最大165°まで螺旋にねじるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
