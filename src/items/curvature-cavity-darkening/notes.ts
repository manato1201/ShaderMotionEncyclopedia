/* 窪みに汚れが溜まる質感(曲率マスク) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/curvature-cavity-darkening.glsl|.hlsl・houdini/curvature-cavity-darkening/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "石柱の溝の底と山、岩の窪みと稜線で明暗が逆になる点を見る。offでは全体が一様な石色で彫りの深さが読みにくい。",
  caution: "曲率は遮蔽そのものではないため、大きな遮蔽物の影響は表せない。",
  tips: ["曲率のスケールを素材に合わせる", "摩耗表現と組み合わせる"],
  methods: {
    three: {
      lang: "ts",
      notes: "溝の石柱とノイズで凹凸を付けた岩の頂点ごとに曲率を求め、窪みは茶色い汚れ、稜線は擦れた白さとして頂点色に焼く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で溝14本の石柱の断面から曲率(窪みか稜線か)を求め、窪みに汚れ、稜線に擦れの明るさを付ける最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で溝14本の石柱の断面から曲率(窪みか稜線か)を求め、窪みに汚れ、稜線に擦れの明るさを付けるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
