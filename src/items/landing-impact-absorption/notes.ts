/* 着地の衝撃を関節で吸収する — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/landing-impact-absorption.glsl|.hlsl・houdini/landing-impact-absorption/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "沈み込みが一瞬でなく屈曲の組み合わせで進む点を見る。沈む距離が長いほど止まり方が柔らかい点も確認する。",
  caution: "沈み込みすぎると次の動作が遅れる。関節の可動域には限界がある。",
  tips: ["足首・膝・股関節で分担する", "減速距離を確保する"],
  methods: {
    three: {
      lang: "ts",
      notes: "台1.56からの落下と膝最大118°の沈み込みの芯(landingState)。デモの人物と台はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で高さ1.56の台から落ち、膝を最大118°まで曲げて沈み込む吸収と、脚を伸ばした硬い着地を比べる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で高さ1.56の台から落ち、膝を最大118°まで曲げて沈み込む吸収と、脚を伸ばした硬い着地を比べるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
